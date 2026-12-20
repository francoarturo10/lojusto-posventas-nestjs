import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class QueryProductosDto {
    @IsOptional()
    @IsString({ message: 'buscar debe ser un texto' })
    buscar?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'categoriaId debe ser un número entero' })
    @Min(1, { message: 'categoriaId no es válido' })
    categoriaId?: number;

    @IsOptional()
    @Transform(({ value }) => {
        if (value === 'true' || value === true) return true;
        if (value === 'false' || value === false) return false;
        return value;
    })
    @IsBoolean({ message: 'activo debe ser booleano' })
    activo?: boolean;
}