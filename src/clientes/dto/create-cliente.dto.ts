import { Transform } from 'class-transformer';
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class CreateClienteDto {
    @IsString({ message: 'Los nombres deben ser un texto' })
    @IsNotEmpty({ message: 'Los nombres son obligatorios' })
    @MaxLength(100, { message: 'Los nombres no pueden superar los 100 caracteres' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    nombres: string;

    @IsString({ message: 'El apellido paterno debe ser un texto' })
    @IsNotEmpty({ message: 'El apellido paterno es obligatorio' })
    @MaxLength(50, { message: 'El apellido paterno no puede superar los 50 caracteres' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    apePaterno: string;

    @IsOptional()
    @IsString({ message: 'El apellido materno debe ser un texto' })
    @MaxLength(50, { message: 'El apellido materno no puede superar los 50 caracteres' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    apeMaterno?: string;

    @IsOptional()
    @IsEmail({}, { message: 'El correo no es válido' })
    @MaxLength(150, { message: 'El correo no puede superar los 150 caracteres' })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toLowerCase() : value,
    )
    correo?: string;

    @IsOptional()
    @IsString({ message: 'El celular debe ser un texto' })
    @MaxLength(50, { message: 'El celular no puede superar los 50 caracteres' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    celular?: string;
}