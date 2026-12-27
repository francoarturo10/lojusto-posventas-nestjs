import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { CreateInsumoDto } from './dto/create-insumo.dto';
import { QueryInsumosDto } from './dto/query-insumos.dto';
import { UpdateInsumoDto } from './dto/update-insumo.dto';
import { InsumosService } from './insumos.service';

@Controller('insumos')
export class InsumosController {
  constructor(private readonly insumosService: InsumosService) {}

  @Get()
  listar(@Query() query: QueryInsumosDto) {
    return this.insumosService.listar(query);
  }

  @Get('indicadores')
  indicadores() {
    return this.insumosService.obtenerIndicadores();
  }

  @Get(':id')
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.insumosService.obtenerPorId(id);
  }

  @Post()
  crear(@Body() dto: CreateInsumoDto) {
    return this.insumosService.crear(dto);
  }

  @Patch(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateInsumoDto,
  ) {
    return this.insumosService.actualizar(id, dto);
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.insumosService.eliminar(id);
  }
}
