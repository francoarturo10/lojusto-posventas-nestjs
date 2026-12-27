import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { UnidadMedida } from '../../../../generated/prisma/client';

export class CreateInsumoDto {
  @Type(() => Number)
  @IsInt({ message: 'La categoría de insumo debe ser un número entero' })
  @Min(1, { message: 'La categoría de insumo es obligatoria' })
  categoriaInsumoId: number;

  @IsString({ message: 'El nombre debe ser un texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(120, { message: 'El nombre no puede superar los 120 caracteres' })
  nombre: string;

  @IsEnum(UnidadMedida, { message: 'La unidad de medida debe ser KG, G, L, ML o UNIDAD' })
  unidadMedida: UnidadMedida;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El stock actual debe ser un número' })
  @Min(0, { message: 'El stock actual no puede ser negativo' })
  stockActual?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El stock mínimo debe ser un número' })
  @Min(0, { message: 'El stock mínimo no puede ser negativo' })
  stockMinimo?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El costo promedio debe ser un número' })
  @Min(0, { message: 'El costo promedio no puede ser negativo' })
  costoPromedio?: number;

  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser booleano' })
  activo?: boolean;
}
