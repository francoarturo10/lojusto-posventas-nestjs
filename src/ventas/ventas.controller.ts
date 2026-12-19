// src/ventas/ventas.controller.ts
import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { VentasService } from './ventas.service';
import { CreateVentaDto } from './dto/create-venta.dto';
import { QueryVentasDto } from './dto/query-ventas.dto';
import { UpdateEstadoVentaDto } from './dto/update-estado-venta.dto';

@Controller('ventas')
export class VentasController {
    constructor(private readonly ventasService: VentasService) { }

    @Post()
    crear(@Body() dtoVenta: CreateVentaDto) {
        return this.ventasService.crearVenta(dtoVenta);
    }

    @Get()
    listar(@Query() filtros: QueryVentasDto) {
        return this.ventasService.listarVentas(filtros);
    }

    @Get(':id')
    obtenerPorId(@Param('id', ParseIntPipe) id: number) {
        return this.ventasService.obtenerVentaPorId(id);
    }

    @Patch(':id/estado')
    cambiarEstado(
        @Param('id', ParseIntPipe) id: number,
        @Body() dtoEstado: UpdateEstadoVentaDto,
    ) {
        return this.ventasService.cambiarEstadoVenta(id, dtoEstado);
    }
}