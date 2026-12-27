import { IsEnum } from 'class-validator';
import { EstadoVenta } from '../../../../generated/prisma/enums';

export class UpdateEstadoVentaDto {
    @IsEnum(EstadoVenta, { message: 'Estado de venta no válido (PENDIENTE, PAGADA, ANULADA)' })
    estado: EstadoVenta;
}