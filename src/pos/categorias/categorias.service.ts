import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Injectable()
export class CategoriasService {
    constructor(private prisma: PrismaService) { }

    async crearCategoria(dtoCategoria: CreateCategoriaDto) {
        try {
            return await this.prisma.categoria.create({
                data: dtoCategoria,
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async actualizarCategoria(id: number, dtoCategoria: UpdateCategoriaDto) {
        try {
            return await this.prisma.categoria.update({
                where: { id },
                data: dtoCategoria,
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    async eliminarCategoria(id: number) {
        try {
            return await this.prisma.categoria.delete({
                where: { id },
            });
        } catch (error) {
            this.handlePrismaError(error);
        }
    }

    private handlePrismaError(error: unknown): never {
        const err = error as { code?: string };
        if (err.code === 'P2002') {
            throw new ConflictException('Ya existe una categoría con ese nombre');
        }
        if (err.code === 'P2025') {
            throw new NotFoundException('La categoría no existe');
        }
        if (err.code === 'P2003') {
            throw new ConflictException('No se puede eliminar la categoría porque tiene productos asociados');
        }

        throw new InternalServerErrorException('Error al procesar la operación en base de datos');
    }
}
