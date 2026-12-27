import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';


export class UpdateCategoriaDto {
    @IsOptional()
    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
    @MaxLength(100, { message: 'El nombre no puede superar los 100 caracteres' })
    nombre?: string;

    @IsOptional()
    @IsBoolean({ message: 'El campo activo debe ser booleano' })
    activo?: boolean;
}