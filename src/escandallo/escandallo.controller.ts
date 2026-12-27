import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { SaveEscandalloDto } from './dto/save-escandallo.dto';
import { EscandalloService } from './escandallo.service';

@Controller('escandallo')
export class EscandalloController {
  constructor(private readonly escandalloService: EscandalloService) {}

  @Get()
  listarResumen() {
    return this.escandalloService.listarResumenProductos();
  }

  @Get('indicadores')
  indicadores() {
    return this.escandalloService.obtenerIndicadores();
  }

  @Get('producto/:productoId')
  obtenerPorProducto(@Param('productoId', ParseIntPipe) productoId: number) {
    return this.escandalloService.obtenerPorProducto(productoId);
  }

  @Post()
  guardar(@Body() dto: SaveEscandalloDto) {
    return this.escandalloService.guardarEscandallo(dto);
  }

  @Delete('producto/:productoId')
  eliminar(@Param('productoId', ParseIntPipe) productoId: number) {
    return this.escandalloService.eliminarPorProducto(productoId);
  }
}
