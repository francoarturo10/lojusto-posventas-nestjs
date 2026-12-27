import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SaveEscandalloDto } from './dto/save-escandallo.dto';

@Injectable()
export class EscandalloService {
  constructor(private readonly prisma: PrismaService) {}

  async listarResumenProductos() {
    const productos = await this.prisma.producto.findMany({
      where: { activo: true },
      include: {
        categoria: true,
        recetas: {
          include: { insumo: true },
        },
      },
      orderBy: { nombre: 'asc' },
    });

    return productos.map((p) => {
      const precioVenta = Number(p.precioActual);
      let costoProduccion = 0;

      const ingredientes = p.recetas.map((r) => {
        const cantidad = Number(r.cantidad);
        const costoUnitario = Number(r.insumo.costoPromedio);
        const subtotal = cantidad * costoUnitario;
        costoProduccion += subtotal;
        return {
          id: r.id,
          insumoId: r.insumoId,
          nombre: r.insumo.nombre,
          unidadMedida: r.insumo.unidadMedida,
          cantidad,
          costoUnitario,
          subtotal: Number(subtotal.toFixed(2)),
        };
      });

      costoProduccion = Number(costoProduccion.toFixed(2));
      const margenBruto = Number((precioVenta - costoProduccion).toFixed(2));
      const margenPorcentaje =
        precioVenta > 0 ? Number(((margenBruto / precioVenta) * 100).toFixed(1)) : 0;

      return {
        productoId: p.id,
        nombre: p.nombre,
        categoria: p.categoria.nombre,
        precioVenta,
        costoProduccion,
        margenBruto,
        margenPorcentaje,
        tieneEscandallo: ingredientes.length > 0,
        cantidadInsumos: ingredientes.length,
        ingredientes,
      };
    });
  }

  async obtenerPorProducto(productoId: number) {
    const producto = await this.prisma.producto.findUnique({
      where: { id: productoId },
      include: {
        categoria: true,
        recetas: {
          include: { insumo: true },
        },
      },
    });

    if (!producto) {
      throw new NotFoundException('El producto no existe');
    }

    const precioVenta = Number(producto.precioActual);
    let costoProduccion = 0;

    const ingredientes = producto.recetas.map((r) => {
      const cantidad = Number(r.cantidad);
      const costoUnitario = Number(r.insumo.costoPromedio);
      const subtotal = cantidad * costoUnitario;
      costoProduccion += subtotal;
      return {
        id: r.id,
        insumoId: r.insumoId,
        nombre: r.insumo.nombre,
        unidadMedida: r.insumo.unidadMedida,
        cantidad,
        costoUnitario,
        subtotal: Number(subtotal.toFixed(2)),
      };
    });

    costoProduccion = Number(costoProduccion.toFixed(2));
    const margenBruto = Number((precioVenta - costoProduccion).toFixed(2));
    const margenPorcentaje =
      precioVenta > 0 ? Number(((margenBruto / precioVenta) * 100).toFixed(1)) : 0;

    return {
      productoId: producto.id,
      nombre: producto.nombre,
      categoria: producto.categoria.nombre,
      precioVenta,
      costoProduccion,
      margenBruto,
      margenPorcentaje,
      ingredientes,
    };
  }

  async guardarEscandallo(dto: SaveEscandalloDto) {
    const producto = await this.prisma.producto.findUnique({
      where: { id: dto.productoId },
    });
    if (!producto) {
      throw new NotFoundException('El producto no existe');
    }

    const insumoIds = dto.items.map((i) => i.insumoId);
    const uniqueIds = new Set(insumoIds);
    if (uniqueIds.size !== insumoIds.length) {
      throw new BadRequestException('No puedes repetir el mismo insumo en el escandallo');
    }

    const insumosExistentes = await this.prisma.insumo.findMany({
      where: { id: { in: insumoIds } },
      select: { id: true },
    });
    if (insumosExistentes.length !== insumoIds.length) {
      throw new NotFoundException('Uno o más insumos no existen');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.receta.deleteMany({
        where: { productoId: dto.productoId },
      });

      await tx.receta.createMany({
        data: dto.items.map((item) => ({
          productoId: dto.productoId,
          insumoId: item.insumoId,
          cantidad: item.cantidad,
        })),
      });
    });

    return this.obtenerPorProducto(dto.productoId);
  }

  async eliminarPorProducto(productoId: number) {
    await this.prisma.receta.deleteMany({
      where: { productoId },
    });
    return { ok: true, productoId };
  }

  async obtenerIndicadores() {
    const resumen = await this.listarResumenProductos();
    const conEscandallo = resumen.filter((r) => r.tieneEscandallo);
    const sinEscandallo = resumen.filter((r) => !r.tieneEscandallo);

    const margenPromedio =
      conEscandallo.length > 0
        ? Number(
            (
              conEscandallo.reduce((acc, item) => acc + item.margenPorcentaje, 0) /
              conEscandallo.length
            ).toFixed(1),
          )
        : 0;

    return {
      totalProductosActivos: resumen.length,
      productosConEscandallo: conEscandallo.length,
      productosSinEscandallo: sinEscandallo.length,
      margenPromedioPorcentaje: margenPromedio,
    };
  }
}
