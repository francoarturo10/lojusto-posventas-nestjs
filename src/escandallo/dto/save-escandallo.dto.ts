import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsNumber, IsPositive, Min, ValidateNested } from 'class-validator';

export class EscandalloItemDto {
  @Type(() => Number)
  @IsInt({ message: 'El insumo debe ser un número entero' })
  @Min(1, { message: 'El insumo es obligatorio' })
  insumoId: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'La cantidad debe ser un número' })
  @IsPositive({ message: 'La cantidad debe ser mayor a 0' })
  cantidad: number;
}

export class SaveEscandalloDto {
  @Type(() => Number)
  @IsInt({ message: 'El producto debe ser un número entero' })
  @Min(1, { message: 'El producto es obligatorio' })
  productoId: number;

  @IsArray({ message: 'Los insumos deben ser una lista' })
  @ArrayMinSize(1, { message: 'Debe incluir al menos un insumo en el escandallo' })
  @ValidateNested({ each: true })
  @Type(() => EscandalloItemDto)
  items: EscandalloItemDto[];
}
