import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateMovimientoDto } from './dto/create-movimiento.dto';
import { QueryMovimientosDto } from './dto/query-movimientos.dto';
import { MovimientosService } from './movimientos.service';

@Controller('movimientos')
export class MovimientosController {
  constructor(private readonly movimientosService: MovimientosService) {}

  @Get()
  listar(@Query() query: QueryMovimientosDto) {
    return this.movimientosService.listar(query);
  }

  @Get('resumen')
  resumen(@Query() query: QueryMovimientosDto) {
    return this.movimientosService.obtenerResumen(query);
  }

  @Post()
  registrar(@Body() dto: CreateMovimientoDto) {
    return this.movimientosService.registrar(dto);
  }
}
