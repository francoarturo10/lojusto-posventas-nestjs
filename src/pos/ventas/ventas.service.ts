import {
    BadRequestException,
    ConflictException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import { CanalVenta, EstadoVenta, Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateVentaDto } from './dto/create-venta.dto';
import { QueryVentasDto } from './dto/query-ventas.dto';
import { AddDetallesVentaDto, UpdateClienteVentaDto, UpdateDetalleVentaDto } from './dto/update-venta-extras.dto';
import { UpdateEstadoVentaDto } from './dto/update-estado-venta.dto';
import { UpdateCanalVentaDto } from './dto/update-canal-venta.dto';

@Injectable()
export class VentasService {
    constructor(private prisma: PrismaService) { }

    async crearVenta(dtoVenta: CreateVentaDto) {
        if (dtoVenta.clienteId && dtoVenta.cliente) {
            throw new BadRequestException('Envía clienteId o cliente, no ambos');
        }

        try {
            return await this.prisma.$transaction(async (tx) => {
                let clienteIdResuelto: number | null = null;

                if (dtoVenta.clienteId) {
                    const existe = await tx.cliente.findUnique({
                        where: { id: dtoVenta.clienteId },
                        select: { id: true },
                    });
                    if (!existe) {
                        throw new NotFoundException(`No existe el cliente con id ${dtoVenta.clienteId}`);
                    }
                    clienteIdResuelto = existe.id;
                } else if (dtoVenta.cliente) {
                    const { correo, celular, nombres, apePaterno, apeMaterno } = dtoVenta.cliente;
                    const correoLimpio = correo?.trim() || null;
                    const celularLimpio = celular?.trim() || null;

                    const clienteExistente =
                        correoLimpio || celularLimpio
                            ? await tx.cliente.findFirst({
                                where: {
                                    OR: [
                                        ...(correoLimpio ? [{ correo: correoLimpio }] : []),
                                        ...(celularLimpio ? [{ celular: celularLimpio }] : []),
                                    ],
                                },
                                select: { id: true },
                            })
                            : null;

                    if (clienteExistente) {
                        clienteIdResuelto = clienteExistente.id;
                    } else {
                        const nuevoCliente = await tx.cliente.create({
                            data: {
                                nombres: nombres.trim(),
                                apePaterno: apePaterno.trim(),
                                apeMaterno: apeMaterno?.trim() || null,
                                correo: correoLimpio,
                                celular: celularLimpio,
                            },
                            select: { id: true },
                        });
                        clienteIdResuelto = nuevoCliente.id;
                    }
                }

                const idsProductos = [...new Set(dtoVenta.detalles.map((d) => d.productoId))];
                const productosDb = await tx.producto.findMany({
                    where: { id: { in: idsProductos } },
                    select: { id: true, nombre: true, precioActual: true, activo: true },
                });

                const mapaProductos = new Map(productosDb.map((p) => [p.id, p]));
                let totalCalculado = 0;

                const detallesData = dtoVenta.detalles.map((item) => {
                    const prod = mapaProductos.get(item.productoId);
                    if (!prod) {
                        throw new NotFoundException(`No existe el producto con id ${item.productoId}`);
                    }
                    if (!prod.activo) {
                        throw new BadRequestException(`El producto "${prod.nombre}" no está activo`);
                    }

                    const precioUnitario = Number(prod.precioActual);
                    totalCalculado += precioUnitario * item.cantidad;

                    return {
                        productoId: prod.id,
                        cantidad: item.cantidad,
                        precioAplicado: prod.precioActual,
                        notas: item.notas?.trim() || null,
                    };
                });

                return await tx.venta.create({
                    data: {
                        clienteId: clienteIdResuelto,
                        canal: dtoVenta.canal ?? CanalVenta.LOCAL,
                        estado: dtoVenta.estado ?? EstadoVenta.PENDIENTE,
                        totalVenta: totalCalculado.toFixed(2),
                        detalles: {
                            create: detallesData,
                        },
                    },
                    include: {
                        cliente: true,
                        detalles: {
                            include: {
                                producto: true,
                            },
                        },
                    },
                });
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async listarVentas(filtros: QueryVentasDto) {
        try {
            const where: Prisma.VentaWhereInput = {};

            if (filtros.estado) {
                where.estado = filtros.estado;
            }
            if (filtros.canal) {
                where.canal = filtros.canal;
            }
            if (filtros.fechaDesde || filtros.fechaHasta) {
                where.fecha = {
                    ...(filtros.fechaDesde
                        ? { gte: new Date(`${filtros.fechaDesde}T00:00:00.000-05:00`) }
                        : {}),
                    ...(filtros.fechaHasta
                        ? { lte: new Date(`${filtros.fechaHasta}T23:59:59.999-05:00`) }
                        : {}),
                };
            }

            return await this.prisma.venta.findMany({
                where,
                take: filtros.limite ?? 50,
                orderBy: { fecha: 'desc' },
                include: {
                    cliente: true,
                    detalles: {
                        include: {
                            producto: true,
                        },
                    },
                },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async obtenerVentaPorId(id: number) {
        try {
            const venta = await this.prisma.venta.findUnique({
                where: { id },
                include: {
                    cliente: true,
                    detalles: {
                        include: {
                            producto: true,
                        },
                    },
                },
            });

            if (!venta) {
                throw new NotFoundException(`No existe la venta con id ${id}`);
            }

            return venta;
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async cambiarEstadoVenta(id: number, dtoEstado: UpdateEstadoVentaDto) {
        try {
            return await this.prisma.$transaction(async (tx) => {
                const ventaActual = await tx.venta.findUnique({
                    where: { id },
                    select: { id: true, estado: true },
                });

                if (!ventaActual) {
                    throw new NotFoundException(`No existe la venta con id ${id}`);
                }

                // if (ventaActual.estado === EstadoVenta.ANULADA && dtoEstado.estado !== EstadoVenta.ANULADA) {
                //     throw new ConflictException('No se puede reactivar una venta anulada');
                // }

                return await tx.venta.update({
                    where: { id },
                    data: { estado: dtoEstado.estado },
                    include: {
                        cliente: true,
                        detalles: {
                            include: {
                                producto: true,
                            },
                        },
                    },
                });
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async cambiarCanalVenta(id: number, dtoCanal: UpdateCanalVentaDto) {
        try {
            const ventaActual = await this.prisma.venta.findUnique({
                where: { id },
                select: { id: true, estado: true },
            });

            if (!ventaActual) {
                throw new NotFoundException(`No existe la venta con id ${id}`);
            }

            if (ventaActual.estado === EstadoVenta.ANULADA) {
                throw new BadRequestException('No se puede cambiar el canal de una venta anulada');
            }

            return await this.prisma.venta.update({
                where: { id },
                data: { canal: dtoCanal.canal },
                include: {
                    cliente: true,
                    detalles: {
                        include: {
                            producto: true,
                        },
                    },
                },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async agregarDetallesVenta(id: number, dto: AddDetallesVentaDto) {
        return this.prisma.$transaction(async (tx) => {
            const venta = await tx.venta.findUnique({ where: { id } });
            if (!venta) {
                throw new NotFoundException(`No existe la venta con id ${id}`);
            }
            if (venta.estado === EstadoVenta.ANULADA) {
                throw new BadRequestException('No se pueden agregar productos a una venta anulada');
            }

            let incrementoTotal = 0;

            for (const item of dto.detalles) {
                const producto = await tx.producto.findUnique({
                    where: { id: item.productoId },
                });
                if (!producto || !producto.activo) {
                    throw new NotFoundException(`Producto con id ${item.productoId} no disponible`);
                }

                const precio = Number(producto.precioActual);
                incrementoTotal += precio * item.cantidad;

                await tx.detalleVenta.create({
                    data: {
                        ventaId: id,
                        productoId: item.productoId,
                        cantidad: item.cantidad,
                        precioAplicado: producto.precioActual,
                        notas: item.notas?.trim() || null,
                    },
                });
            }

            return tx.venta.update({
                where: { id },
                data: {
                    totalVenta: Number(venta.totalVenta) + incrementoTotal,
                },
                include: {
                    cliente: true,
                    detalles: { include: { producto: true } },
                },
            });
        });
    }

    async actualizarDetalleVenta(ventaId: number, detalleId: number, dto: UpdateDetalleVentaDto) {
        const venta = await this.prisma.venta.findUnique({
            where: { id: ventaId },
            include: { detalles: true },
        });
        if (!venta) {
            throw new NotFoundException(`No existe la venta con id ${ventaId}`);
        }
        if (venta.estado === EstadoVenta.ANULADA) {
            throw new BadRequestException('No se pueden modificar productos de una venta anulada');
        }

        const detalle = venta.detalles.find((d) => d.id === detalleId);
        if (!detalle) {
            throw new NotFoundException(`No existe el detalle con id ${detalleId} en la venta ${ventaId}`);
        }

        const nuevoTotal = venta.detalles.reduce(
            (acc, d) => acc + Number(d.precioAplicado) * (d.id === detalleId ? dto.cantidad : d.cantidad),
            0,
        );

        await this.prisma.detalleVenta.update({
            where: { id: detalleId },
            data: { cantidad: dto.cantidad },
        });

        return this.prisma.venta.update({
            where: { id: ventaId },
            data: { totalVenta: nuevoTotal },
            include: {
                cliente: true,
                detalles: { include: { producto: true } },
            },
        });
    }

    async eliminarDetalleVenta(ventaId: number, detalleId: number) {
        const venta = await this.prisma.venta.findUnique({
            where: { id: ventaId },
            include: { detalles: true },
        });
        if (!venta) {
            throw new NotFoundException(`No existe la venta con id ${ventaId}`);
        }
        if (venta.estado === EstadoVenta.ANULADA) {
            throw new BadRequestException('No se pueden eliminar productos de una venta anulada');
        }

        const detalle = venta.detalles.find((d) => d.id === detalleId);
        if (!detalle) {
            throw new NotFoundException(`No existe el detalle con id ${detalleId} en la venta ${ventaId}`);
        }

        const nuevoTotal = venta.detalles
            .filter((d) => d.id !== detalleId)
            .reduce((acc, d) => acc + Number(d.precioAplicado) * d.cantidad, 0);

        await this.prisma.detalleVenta.delete({
            where: { id: detalleId },
        });

        return this.prisma.venta.update({
            where: { id: ventaId },
            data: { totalVenta: nuevoTotal },
            include: {
                cliente: true,
                detalles: { include: { producto: true } },
            },
        });
    }

    async actualizarClienteVenta(id: number, dto: UpdateClienteVentaDto) {
        const venta = await this.prisma.venta.findUnique({ where: { id } });
        if (!venta) {
            throw new NotFoundException(`No existe la venta con id ${id}`);
        }

        if (dto.clienteId) {
            const cliente = await this.prisma.cliente.findUnique({
                where: { id: dto.clienteId },
            });
            if (!cliente) {
                throw new NotFoundException(`No existe el cliente con id ${dto.clienteId}`);
            }
        }

        return this.prisma.venta.update({
            where: { id },
            data: { clienteId: dto.clienteId ?? null },
            include: {
                cliente: true,
                detalles: { include: { producto: true } },
            },
        });
    }

    private handlePrismaError(error: unknown): never {
        if (
            error instanceof BadRequestException ||
            error instanceof NotFoundException ||
            error instanceof ConflictException
        ) {
            throw error;
        }

        const err = error as { code?: string };
        if (err?.code === 'P2002') {
            throw new ConflictException('Ya existe un cliente con ese correo o celular');
        }
        if (err?.code === 'P2025') {
            throw new NotFoundException('El registro solicitado no existe');
        }
        if (err?.code === 'P2003') {
            throw new ConflictException('Referencia inválida en la venta');
        }

        throw new InternalServerErrorException('Error al procesar la venta en base de datos');
    }
}