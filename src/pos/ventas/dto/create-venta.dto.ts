import { Type } from 'class-transformer';
import {
    ArrayMinSize,
    IsArray,
    IsEmail,
    IsEnum,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';
import { CanalVenta, EstadoVenta } from '../../../../generated/prisma/client';

export class ClienteVentaDto {
    @IsString({ message: 'Los nombres deben ser un texto' })
    @IsNotEmpty({ message: 'Los nombres son obligatorios' })
    @MaxLength(100, { message: 'Los nombres no pueden superar los 100 caracteres' })
    nombres: string;

    @IsString({ message: 'El apellido paterno debe ser un texto' })
    @IsNotEmpty({ message: 'El apellido paterno es obligatorio' })
    @MaxLength(50, { message: 'El apellido paterno no puede superar los 50 caracteres' })
    apePaterno: string;

    @IsOptional()
    @IsString({ message: 'El apellido materno debe ser un texto' })
    @MaxLength(50, { message: 'El apellido materno no puede superar los 50 caracteres' })
    apeMaterno?: string;

    @IsOptional()
    @IsEmail({}, { message: 'El correo no es válido' })
    @MaxLength(150, { message: 'El correo no puede superar los 150 caracteres' })
    correo?: string;

    @IsOptional()
    @IsString({ message: 'El celular debe ser un texto' })
    @MaxLength(50, { message: 'El celular no puede superar los 50 caracteres' })
    celular?: string;
}

export class DetalleVentaItemDto {
    @Type(() => Number)
    @IsInt({ message: 'El producto debe ser un número entero' })
    @Min(1, { message: 'El producto no es válido' })
    productoId: number;

    @Type(() => Number)
    @IsInt({ message: 'La cantidad debe ser un número entero' })
    @Min(1, { message: 'La cantidad debe ser al menos 1' })
    cantidad: number;

    @IsOptional()
    @IsString({ message: 'Las notas deben ser un texto' })
    @MaxLength(255, { message: 'Las notas no pueden superar los 255 caracteres' })
    notas?: string;
}

export class CreateVentaDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'El clienteId debe ser un número entero' })
    @Min(1, { message: 'El clienteId no es válido' })
    clienteId?: number;

    @IsOptional()
    @ValidateNested()
    @Type(() => ClienteVentaDto)
    cliente?: ClienteVentaDto;

    @IsOptional()
    @IsEnum(CanalVenta, { message: 'Canal de venta no válido' })
    canal?: CanalVenta;

    @IsOptional()
    @IsEnum(EstadoVenta, { message: 'Estado de venta no válido' })
    estado?: EstadoVenta;

    @IsArray({ message: 'Los detalles deben ser un arreglo' })
    @ArrayMinSize(1, { message: 'La venta debe tener al menos un producto' })
    @ValidateNested({ each: true })
    @Type(() => DetalleVentaItemDto)
    detalles: DetalleVentaItemDto[];
}