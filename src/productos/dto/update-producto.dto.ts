import { Type } from 'class-transformer';
import {
    IsBoolean,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    MaxLength,
    Min,
} from 'class-validator';

export class UpdateProductoDto {
    @IsOptional()
    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
    @MaxLength(120, { message: 'El nombre no puede superar los 120 caracteres' })
    nombre?: string;

    @IsOptional()
    @IsString({ message: 'La descripción debe ser un texto' })
    @MaxLength(500, { message: 'La descripción no puede superar los 500 caracteres' })
    descripcion?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber(
        { maxDecimalPlaces: 2 },
        { message: 'El precioActual debe ser un número válido (máx. 2 decimales)' },
    )
    @Min(0, { message: 'El precioActual no puede ser negativo' })
    precioActual?: number;

    @IsOptional()
    @IsBoolean({ message: 'activo debe ser booleano' })
    activo?: boolean;

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'categoriaId debe ser un número entero' })
    @Min(1, { message: 'categoriaId no es válido' })
    categoriaId?: number;
}