import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoriaInsumoDto } from './dto/create-categoria-insumo.dto';
import { UpdateCategoriaInsumoDto } from './dto/update-categoria-insumo.dto';

@Injectable()
export class CategoriasInsumoService {
  constructor(private readonly prisma: PrismaService) {}

  async listar() {
    return this.prisma.categoriaInsumo.findMany({
      orderBy: { nombre: 'asc' },
    });
  }

  async crear(dto: CreateCategoriaInsumoDto) {
    try {
      return await this.prisma.categoriaInsumo.create({ data: dto });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async actualizar(id: number, dto: UpdateCategoriaInsumoDto) {
    try {
      return await this.prisma.categoriaInsumo.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async eliminar(id: number) {
    try {
      return await this.prisma.categoriaInsumo.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  private handlePrismaError(error: unknown): never {
    const err = error as { code?: string };
    if (err.code === 'P2002') {
      throw new ConflictException('Ya existe una categoría de insumo con ese nombre');
    }
    if (err.code === 'P2025') {
      throw new NotFoundException('La categoría de insumo no existe');
    }
    if (err.code === 'P2003') {
      throw new ConflictException('No se puede eliminar porque tiene insumos asociados');
    }
    throw new InternalServerErrorException('Error al procesar la operación en base de datos');
  }
}
