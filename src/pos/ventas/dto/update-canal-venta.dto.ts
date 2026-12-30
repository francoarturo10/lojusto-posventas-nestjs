import { IsEnum } from 'class-validator';
import { CanalVenta } from '../../../../generated/prisma/enums';

export class UpdateCanalVentaDto {
    @IsEnum(CanalVenta, { message: 'Canal de venta no válido' })
    canal: CanalVenta;
}
