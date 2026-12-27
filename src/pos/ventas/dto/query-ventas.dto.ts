import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { CanalVenta, EstadoVenta } from '../../../../generated/prisma/enums.js';

export class QueryVentasDto {
    @IsOptional()
    @IsEnum(EstadoVenta, { message: 'Estado de venta no válido' })
    estado?: EstadoVenta;

    @IsOptional()
    @IsEnum(CanalVenta, { message: 'Canal de venta no válido' })
    canal?: CanalVenta;

    @IsOptional()
    @IsDateString({}, { message: 'fechaDesde debe tener formato ISO (YYYY-MM-DD)' })
    fechaDesde?: string;

    @IsOptional()
    @IsDateString({}, { message: 'fechaHasta debe tener formato ISO (YYYY-MM-DD)' })
    fechaHasta?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'limite debe ser un número entero' })
    @Min(1, { message: 'limite debe ser mayor a 0' })
    limite?: number;
}