import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsOptional, Min, ValidateNested } from 'class-validator';
import { DetalleVentaItemDto } from './create-venta.dto';

export class AddDetallesVentaDto {
    @IsArray({ message: 'Los detalles deben ser un arreglo' })
    @ArrayMinSize(1, { message: 'Debes enviar al menos un producto' })
    @ValidateNested({ each: true })
    @Type(() => DetalleVentaItemDto)
    detalles: DetalleVentaItemDto[];
}

export class UpdateClienteVentaDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'El clienteId debe ser un número entero' })
    @Min(1, { message: 'El clienteId no es válido' })
    clienteId?: number | null;
}

export class UpdateDetalleVentaDto {
    @Type(() => Number)
    @IsInt({ message: 'La cantidad debe ser un número entero' })
    @Min(1, { message: 'La cantidad mínima es 1' })
    cantidad: number;
}