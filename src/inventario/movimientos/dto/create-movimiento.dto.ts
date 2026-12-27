import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNumber, IsOptional, IsPositive, IsString, MaxLength, Min } from 'class-validator';
import { TipoMovimiento } from '../../../../generated/prisma/client';

export class CreateMovimientoDto {
  @Type(() => Number)
  @IsInt({ message: 'El insumo debe ser un número entero' })
  @Min(1, { message: 'El insumo es obligatorio' })
  insumoId: number;

  @IsEnum(TipoMovimiento, {
    message: 'El tipo debe ser ENTRADA_COMPRA, SALIDA_VENTA, SALIDA_CONSUMO, MERMA o AJUSTE',
  })
  tipo: TipoMovimiento;

  @Type(() => Number)
  @IsNumber({}, { message: 'La cantidad debe ser un número' })
  @IsPositive({ message: 'La cantidad debe ser mayor a 0' })
  cantidad: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El costo total debe ser un número' })
  @Min(0, { message: 'El costo total no puede ser negativo' })
  costoTotal?: number;

  @IsOptional()
  @IsString({ message: 'El motivo debe ser un texto' })
  @MaxLength(255, { message: 'El motivo no puede superar los 255 caracteres' })
  motivo?: string;
}
