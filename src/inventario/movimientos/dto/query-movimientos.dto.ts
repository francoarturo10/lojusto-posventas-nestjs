import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsOptional } from 'class-validator';
import { TipoMovimiento } from '../../../../generated/prisma/client';

export class QueryMovimientosDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  insumoId?: number;

  @IsOptional()
  @IsEnum(TipoMovimiento)
  tipo?: TipoMovimiento;

  @IsOptional()
  @IsDateString()
  desde?: string;

  @IsOptional()
  @IsDateString()
  hasta?: string;
}
