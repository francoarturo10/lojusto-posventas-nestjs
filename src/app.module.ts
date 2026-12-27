import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { CategoriasModule } from './pos/categorias/categorias.module';
import { VentasModule } from './pos/ventas/ventas.module';
import { ClientesModule } from './pos/clientes/clientes.module';
import { ProductosModule } from './pos/productos/productos.module';
import { InventarioModule } from './inventario/inventario.module';
import { EscandalloModule } from './escandallo/escandallo.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, CategoriasModule, VentasModule, ClientesModule, ProductosModule, InventarioModule, EscandalloModule],
})
export class AppModule {}
