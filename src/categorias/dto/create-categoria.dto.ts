import { IsBoolean, IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min, MinLength, } from 'class-validator';

export class CreateCategoriaDto {

    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre es obligatorio' })
    @MaxLength(100, { message: 'El nombre no puede superar los 100 caracteres' })
    nombre: string;

    // @IsBoolean({ message: 'El campo activo debe ser booleano' })
    // activo: boolean;
}