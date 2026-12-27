import {
    BadRequestException,
    ConflictException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { QueryProductosDto } from './dto/query-productos.dto';

@Injectable()
export class ProductosService {
    constructor(private readonly prisma: PrismaService) { }

    async crearProducto(dtoProducto: CreateProductoDto) {
        try {
            const categoria = await this.prisma.categoria.findUnique({
                where: { id: dtoProducto.categoriaId },
                select: { id: true },
            });

            if (!categoria) {
                throw new NotFoundException(
                    `No existe la categoría con id ${dtoProducto.categoriaId}`,
                );
            }

            return await this.prisma.producto.create({
                data: {
                    nombre: dtoProducto.nombre.trim(),
                    descripcion: dtoProducto.descripcion?.trim() || null,
                    precioActual: dtoProducto.precioActual.toFixed(2),
                    activo: dtoProducto.activo ?? true,
                    categoriaId: dtoProducto.categoriaId,
                },
                include: {
                    categoria: true,
                },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async listarProductos(filtros: QueryProductosDto) {
        try {
            const where: Prisma.ProductoWhereInput = {};

            if (filtros.categoriaId) {
                where.categoriaId = filtros.categoriaId;
            }
            if (typeof filtros.activo === 'boolean') {
                where.activo = filtros.activo;
            }
            if (filtros.buscar?.trim()) {
                const termino = filtros.buscar.trim();
                where.OR = [
                    { nombre: { contains: termino, mode: 'insensitive' } },
                    { descripcion: { contains: termino, mode: 'insensitive' } },
                ];
            }

            return await this.prisma.producto.findMany({
                where,
                orderBy: [{ categoriaId: 'asc' }, { nombre: 'asc' }],
                include: {
                    categoria: true,
                },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async obtenerProductoPorId(id: number) {
        try {
            const producto = await this.prisma.producto.findUnique({
                where: { id },
                include: {
                    categoria: true,
                },
            });

            if (!producto) {
                throw new NotFoundException(`No existe el producto con id ${id}`);
            }

            return producto;
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async actualizarProducto(id: number, dtoProducto: UpdateProductoDto) {
        try {
            await this.obtenerProductoPorId(id);

            if (dtoProducto.categoriaId !== undefined) {
                const categoria = await this.prisma.categoria.findUnique({
                    where: { id: dtoProducto.categoriaId },
                    select: { id: true },
                });
                if (!categoria) {
                    throw new NotFoundException(
                        `No existe la categoría con id ${dtoProducto.categoriaId}`,
                    );
                }
            }

            const data: Prisma.ProductoUpdateInput = {};
            if (dtoProducto.nombre !== undefined) {
                data.nombre = dtoProducto.nombre.trim();
            }
            if (dtoProducto.descripcion !== undefined) {
                data.descripcion = dtoProducto.descripcion.trim() || null;
            }
            if (dtoProducto.precioActual !== undefined) {
                data.precioActual = dtoProducto.precioActual.toFixed(2);
            }
            if (dtoProducto.activo !== undefined) {
                data.activo = dtoProducto.activo;
            }
            if (dtoProducto.categoriaId !== undefined) {
                data.categoria = { connect: { id: dtoProducto.categoriaId } };
            }

            return await this.prisma.producto.update({
                where: { id },
                data,
                include: {
                    categoria: true,
                },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async eliminarProducto(id: number) {
        try {
            await this.obtenerProductoPorId(id);

            return await this.prisma.producto.delete({
                where: { id },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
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
            throw new ConflictException('Ya existe un producto con ese nombre');
        }
        if (err?.code === 'P2025') {
            throw new NotFoundException('El producto solicitado no existe');
        }
        if (err?.code === 'P2003') {
            throw new ConflictException(
                'No se puede completar la operación por referencia en ventas o categoría',
            );
        }

        throw new InternalServerErrorException(
            'Error al procesar el producto en base de datos',
        );
    }
}