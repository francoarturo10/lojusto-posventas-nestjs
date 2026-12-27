import {
    BadRequestException,
    ConflictException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';

@Injectable()
export class ClientesService {
    constructor(private prisma: PrismaService) { }

    async crearCliente(dtoCliente: CreateClienteDto) {
        try {
            return await this.prisma.cliente.create({
                data: {
                    nombres: dtoCliente.nombres,
                    apePaterno: dtoCliente.apePaterno,
                    apeMaterno: dtoCliente.apeMaterno || null,
                    correo: dtoCliente.correo || null,
                    celular: dtoCliente.celular || null,
                },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async listarClientes(buscar?: string) {
        try {
            const termino = buscar?.trim();

            return await this.prisma.cliente.findMany({
                where: termino
                    ? {
                        OR: [
                            { nombres: { contains: termino, mode: 'insensitive' } },
                            { apePaterno: { contains: termino, mode: 'insensitive' } },
                            { apeMaterno: { contains: termino, mode: 'insensitive' } },
                            { celular: { contains: termino, mode: 'insensitive' } },
                            { correo: { contains: termino, mode: 'insensitive' } },
                        ],
                    }
                    : undefined,
                orderBy: { id: 'desc' },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async obtenerClientePorId(id: number) {
        try {
            const cliente = await this.prisma.cliente.findUnique({
                where: { id },
                include: {
                    ventas: {
                        orderBy: { fecha: 'desc' },
                    },
                },
            });

            if (!cliente) {
                throw new NotFoundException(`No existe el cliente con id ${id}`);
            }

            return cliente;
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async actualizarCliente(id: number, dtoCliente: UpdateClienteDto) {
        try {
            return await this.prisma.cliente.update({
                where: { id },
                data: {
                    ...(dtoCliente.nombres !== undefined ? { nombres: dtoCliente.nombres } : {}),
                    ...(dtoCliente.apePaterno !== undefined ? { apePaterno: dtoCliente.apePaterno } : {}),
                    ...(dtoCliente.apeMaterno !== undefined
                        ? { apeMaterno: dtoCliente.apeMaterno || null }
                        : {}),
                    ...(dtoCliente.correo !== undefined
                        ? { correo: dtoCliente.correo || null }
                        : {}),
                    ...(dtoCliente.celular !== undefined
                        ? { celular: dtoCliente.celular || null }
                        : {}),
                },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async eliminarCliente(id: number) {
        try {
            return await this.prisma.cliente.delete({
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
            throw new ConflictException('Ya existe un cliente con ese correo o celular');
        }
        if (err?.code === 'P2025') {
            throw new NotFoundException('El cliente no existe');
        }
        if (err?.code === 'P2003') {
            throw new ConflictException('No se puede eliminar el cliente por registros asociados');
        }

        throw new InternalServerErrorException('Error al procesar la operación en base de datos');
    }
}