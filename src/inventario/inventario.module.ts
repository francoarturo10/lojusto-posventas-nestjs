import { Module } from '@nestjs/common';
import { CategoriasInsumoController } from './categorias-insumo/categorias-insumo.controller';
import { CategoriasInsumoService } from './categorias-insumo/categorias-insumo.service';
import { InsumosController } from './insumos/insumos.controller';
import { InsumosService } from './insumos/insumos.service';
import { MovimientosController } from './movimientos/movimientos.controller';
import { MovimientosService } from './movimientos/movimientos.service';

@Module({
  controllers: [CategoriasInsumoController, InsumosController, MovimientosController],
  providers: [CategoriasInsumoService, InsumosService, MovimientosService],
  exports: [InsumosService, MovimientosService],
})
export class InventarioModule {}
