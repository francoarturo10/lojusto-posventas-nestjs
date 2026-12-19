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
import { ClientesService } from './clientes.service';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';

@Controller('clientes')
export class ClientesController {
    constructor(private readonly clientesService: ClientesService) { }

    @Post()
    crear(@Body() dtoCliente: CreateClienteDto) {
        return this.clientesService.crearCliente(dtoCliente);
    }

    @Get()
    listar(@Query('buscar') buscar?: string) {
        return this.clientesService.listarClientes(buscar);
    }

    @Get(':id')
    obtenerPorId(@Param('id', ParseIntPipe) id: number) {
        return this.clientesService.obtenerClientePorId(id);
    }

    @Patch(':id')
    actualizar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dtoCliente: UpdateClienteDto,
    ) {
        return this.clientesService.actualizarCliente(id, dtoCliente);
    }

    @Delete(':id')
    eliminar(@Param('id', ParseIntPipe) id: number) {
        return this.clientesService.eliminarCliente(id);
    }
}