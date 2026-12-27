import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
} from '@nestjs/common';
import { ProductosService } from './productos.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { QueryProductosDto } from './dto/query-productos.dto';

@Controller('productos')
export class ProductosController {
    constructor(private readonly productosService: ProductosService) { }

    @Post()
    crear(@Body() dtoProducto: CreateProductoDto) {
        return this.productosService.crearProducto(dtoProducto);
    }

    @Get()
    listar(@Query() filtros: QueryProductosDto) {
        return this.productosService.listarProductos(filtros);
    }

    @Get(':id')
    obtenerPorId(@Param('id', ParseIntPipe) id: number) {
        return this.productosService.obtenerProductoPorId(id);
    }

    @Patch(':id')
    actualizar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dtoProducto: UpdateProductoDto,
    ) {
        return this.productosService.actualizarProducto(id, dtoProducto);
    }

    @Delete(':id')
    eliminar(@Param('id', ParseIntPipe) id: number) {
        return this.productosService.eliminarProducto(id);
    }
}