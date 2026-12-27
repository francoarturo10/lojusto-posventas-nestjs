import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { TipoMovimiento } from '../../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMovimientoDto } from './dto/create-movimiento.dto';
import { QueryMovimientosDto } from './dto/query-movimientos.dto';

const TIPOS_SALIDA: TipoMovimiento[] = [
  TipoMovimiento.SALIDA_VENTA,
  TipoMovimiento.SALIDA_CONSUMO,
  TipoMovimiento.MERMA,
];

@Injectable()
export class MovimientosService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(query: QueryMovimientosDto) {
    const fechaFilter: { gte?: Date; lte?: Date } = {};
    if (query.desde) fechaFilter.gte = new Date(query.desde);
    if (query.hasta) {
      const hastaDate = new Date(query.hasta);
      hastaDate.setHours(23, 59, 59, 999);
      fechaFilter.lte = hastaDate;
    }

    const movimientos = await this.prisma.movimientoInventario.findMany({
      where: {
        ...(query.insumoId ? { insumoId: query.insumoId } : {}),
        ...(query.tipo ? { tipo: query.tipo } : {}),
        ...(query.desde || query.hasta ? { fecha: fechaFilter } : {}),
      },
      include: {
        insumo: {
          select: { id: true, nombre: true, unidadMedida: true },
        },
      },
      orderBy: { fecha: 'desc' },
      take: 200,
    });

    return movimientos.map((m) => ({
      ...m,
      cantidad: Number(m.cantidad),
      costoTotal: m.costoTotal !== null ? Number(m.costoTotal) : null,
    }));
  }

  async registrar(dto: CreateMovimientoDto) {
    return this.prisma.$transaction(async (tx) => {
      const insumo = await tx.insumo.findUnique({
        where: { id: dto.insumoId },
      });

      if (!insumo) {
        throw new NotFoundException('El insumo no existe');
      }

      const stockActual = Number(insumo.stockActual);
      const costoActual = Number(insumo.costoPromedio);
      const esSalida = TIPOS_SALIDA.includes(dto.tipo);

      if (esSalida && stockActual < dto.cantidad) {
        throw new BadRequestException(
          `Stock insuficiente para "${insumo.nombre}". Disponible: ${stockActual} ${insumo.unidadMedida}`,
        );
      }

      const nuevoStock = esSalida
        ? stockActual - dto.cantidad
        : stockActual + dto.cantidad;

      let nuevoCostoPromedio = costoActual;
      let costoTotalMovimiento = dto.costoTotal;

      if (dto.tipo === TipoMovimiento.ENTRADA_COMPRA && dto.costoTotal !== undefined && dto.costoTotal > 0) {
        const valorAnterior = stockActual * costoActual;
        nuevoCostoPromedio = Number(((valorAnterior + dto.costoTotal) / nuevoStock).toFixed(4));
      } else if (esSalida && costoTotalMovimiento === undefined) {
        costoTotalMovimiento = Number((dto.cantidad * costoActual).toFixed(2));
      }

      await tx.insumo.update({
        where: { id: insumo.id },
        data: {
          stockActual: nuevoStock,
          costoPromedio: nuevoCostoPromedio,
        },
      });

      const movimiento = await tx.movimientoInventario.create({
        data: {
          insumoId: dto.insumoId,
          tipo: dto.tipo,
          cantidad: dto.cantidad,
          costoTotal: costoTotalMovimiento,
          motivo: dto.motivo,
        },
        include: {
          insumo: {
            select: { id: true, nombre: true, unidadMedida: true },
          },
        },
      });

      return {
        ...movimiento,
        cantidad: Number(movimiento.cantidad),
        costoTotal: movimiento.costoTotal !== null ? Number(movimiento.costoTotal) : null,
        nuevoStock,
      };
    });
  }

  async obtenerResumen(query: QueryMovimientosDto) {
    const fechaFilter: { gte?: Date; lte?: Date } = {};
    if (query.desde) fechaFilter.gte = new Date(query.desde);
    if (query.hasta) {
      const hastaDate = new Date(query.hasta);
      hastaDate.setHours(23, 59, 59, 999);
      fechaFilter.lte = hastaDate;
    }

    const movimientos = await this.prisma.movimientoInventario.findMany({
      where: {
        ...(query.desde || query.hasta ? { fecha: fechaFilter } : {}),
      },
    });

    let totalEntradas = 0;
    let costoEntradas = 0;
    let totalSalidas = 0;
    let costoSalidas = 0;
    let totalMermas = 0;
    let costoMermas = 0;

    for (const m of movimientos) {
      const costo = m.costoTotal !== null ? Number(m.costoTotal) : 0;
      if (m.tipo === TipoMovimiento.ENTRADA_COMPRA || m.tipo === TipoMovimiento.AJUSTE) {
        totalEntradas += 1;
        costoEntradas += costo;
      } else if (m.tipo === TipoMovimiento.MERMA) {
        totalMermas += 1;
        costoMermas += costo;
        totalSalidas += 1;
        costoSalidas += costo;
      } else {
        totalSalidas += 1;
        costoSalidas += costo;
      }
    }

    return {
      totalMovimientos: movimientos.length,
      totalEntradas,
      costoEntradas: Number(costoEntradas.toFixed(2)),
      totalSalidas,
      costoSalidas: Number(costoSalidas.toFixed(2)),
      totalMermas,
      costoMermas: Number(costoMermas.toFixed(2)),
    };
  }
}
