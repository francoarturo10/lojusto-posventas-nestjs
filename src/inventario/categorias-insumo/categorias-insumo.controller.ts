import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CategoriasInsumoService } from './categorias-insumo.service';
import { CreateCategoriaInsumoDto } from './dto/create-categoria-insumo.dto';
import { UpdateCategoriaInsumoDto } from './dto/update-categoria-insumo.dto';

@Controller('categorias-insumo')
export class CategoriasInsumoController {
  constructor(private readonly categoriasInsumoService: CategoriasInsumoService) {}

  @Get()
  listar() {
    return this.categoriasInsumoService.listar();
  }

  @Post()
  crear(@Body() dto: CreateCategoriaInsumoDto) {
    return this.categoriasInsumoService.crear(dto);
  }

  @Patch(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoriaInsumoDto,
  ) {
    return this.categoriasInsumoService.actualizar(id, dto);
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasInsumoService.eliminar(id);
  }
}
