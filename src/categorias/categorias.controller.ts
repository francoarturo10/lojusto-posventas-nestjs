import { Body, Controller, Delete, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CategoriasService } from './categorias.service';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Controller('categorias')
export class CategoriasController {

    constructor(private readonly categoriasService: CategoriasService) { }

    @Post()
    crear(@Body() dtoCategoria: CreateCategoriaDto) {
        return this.categoriasService.crearCategoria(dtoCategoria);
    }

    @Patch(':id')
    actualizar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dtoCategoria: UpdateCategoriaDto,
    ) {
        return this.categoriasService.actualizarCategoria(id, dtoCategoria);
    }

    @Delete(':id')
    eliminar(@Param('id', ParseIntPipe) id: number) {
        return this.categoriasService.eliminarCategoria(id);
    }
}
