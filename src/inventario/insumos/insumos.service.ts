import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInsumoDto } from './dto/create-insumo.dto';
import { QueryInsumosDto } from './dto/query-insumos.dto';
import { UpdateInsumoDto } from './dto/update-insumo.dto';

@Injectable()
export class InsumosService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(query: QueryInsumosDto) {
    const insumos = await this.prisma.insumo.findMany({
      where: {
        ...(query.categoriaInsumoId ? { categoriaInsumoId: query.categoriaInsumoId } : {}),
        ...(query.soloActivos ? { activo: true } : {}),
        ...(query.buscar
          ? { nombre: { contains: query.buscar, mode: 'insensitive' } }
          : {}),
      },
      include: { categoria: true },
      orderBy: { nombre: 'asc' },
    });

    const mapped = insumos.map((insumo) => {
      const stockActual = Number(insumo.stockActual);
      const stockMinimo = Number(insumo.stockMinimo);
      const costoPromedio = Number(insumo.costoPromedio);
      return {
        ...insumo,
        stockActual,
        stockMinimo,
        costoPromedio,
        valorTotal: Number((stockActual * costoPromedio).toFixed(2)),
        stockBajo: stockActual <= stockMinimo,
      };
    });

    if (query.soloStockBajo) {
      return mapped.filter((i) => i.stockBajo);
    }
    return mapped;
  }

  async obtenerPorId(id: number) {
    const insumo = await this.prisma.insumo.findUnique({
      where: { id },
      include: { categoria: true },
    });
    if (!insumo) {
      throw new NotFoundException('El insumo no existe');
    }
    const stockActual = Number(insumo.stockActual);
    const costoPromedio = Number(insumo.costoPromedio);
    return {
      ...insumo,
      stockActual,
      stockMinimo: Number(insumo.stockMinimo),
      costoPromedio,
      valorTotal: Number((stockActual * costoPromedio).toFixed(2)),
    };
  }

  async obtenerIndicadores() {
    const insumos = await this.prisma.insumo.findMany({
      where: { activo: true },
      include: { categoria: true },
    });

    let valorTotalInventario = 0;
    const alertasStockBajo: Array<{
      id: number;
      nombre: string;
      unidadMedida: string;
      stockActual: number;
      stockMinimo: number;
      categoria: string;
    }> = [];
    let sinStock = 0;

    for (const insumo of insumos) {
      const stock = Number(insumo.stockActual);
      const minimo = Number(insumo.stockMinimo);
      const costo = Number(insumo.costoPromedio);
      valorTotalInventario += stock * costo;

      if (stock <= 0) {
        sinStock += 1;
      }
      if (stock <= minimo) {
        alertasStockBajo.push({
          id: insumo.id,
          nombre: insumo.nombre,
          unidadMedida: insumo.unidadMedida,
          stockActual: stock,
          stockMinimo: minimo,
          categoria: insumo.categoria.nombre,
        });
      }
    }

    return {
      totalInsumosActivos: insumos.length,
      valorTotalInventario: Number(valorTotalInventario.toFixed(2)),
      cantidadStockBajo: alertasStockBajo.length,
      cantidadSinStock: sinStock,
      alertasStockBajo,
    };
  }

  async crear(dto: CreateInsumoDto) {
    try {
      return await this.prisma.insumo.create({
        data: dto,
        include: { categoria: true },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async actualizar(id: number, dto: UpdateInsumoDto) {
    try {
      return await this.prisma.insumo.update({
        where: { id },
        data: dto,
        include: { categoria: true },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async eliminar(id: number) {
    try {
      return await this.prisma.insumo.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  private handlePrismaError(error: unknown): never {
    const err = error as { code?: string };
    if (err.code === 'P2002') {
      throw new ConflictException('Ya existe un insumo con ese nombre');
    }
    if (err.code === 'P2025') {
      throw new NotFoundException('El insumo no existe');
    }
    if (err.code === 'P2003') {
      throw new ConflictException('No se puede completar la operación por referencias asociadas');
    }
    throw new InternalServerErrorException('Error al procesar la operación en base de datos');
  }
}
