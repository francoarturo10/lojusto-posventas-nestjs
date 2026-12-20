<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

# backlojustopos — API REST POS (Lo Justo)

API REST backend desarrollada con **NestJS v12**, **Prisma v7** (`@prisma/adapter-pg`) y **PostgreSQL en Neon**, diseñada para la operación de punto de venta (POS) de **Lo Justo** (gestión de categorías, productos, clientes y ventas transaccionales) y desplegada en **Railway**.

## Arquitectura y módulos

- **Núcleo y configuración:** `AppModule` con `ConfigModule.forRoot({ isGlobal: true })`, `ValidationPipe` global (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) y CORS configurable vía `CORS_ORIGINS`[cite: 14, 15, 21].
- **Persistencia:** `PrismaModule` (global) y `PrismaService` extendiendo `PrismaClient` con `PrismaPg` (`connectionString` desde `DATABASE_URL`)[cite: 4, 5].
- **Módulos de negocio:**
  - `CategoriasModule`: creación, actualización y eliminación de categorías (con manejo de conflictos `P2002`, `P2025` y `P2003`)[cite: 6, 7, 8].
  - `ProductosModule`: catálogo de productos activos/precios referenciados en las ventas[cite: 3].
  - `ClientesModule`: CRUD completo y búsqueda (`?buscar=`) por nombres, apellidos, celular o correo, con historial de ventas[cite: 9, 10, 11].
  - `VentasModule`: creación atómica en `prisma.$transaction` (resolución/creación de cliente, validación de productos activos, cálculo de `totalVenta` y `precioAplicado`), listado con filtros (`estado`, `canal`, `fechaDesde`, `fechaHasta`, `limite`), consulta por ID y cambio de estado (`PENDIENTE`, `PAGADA`, `ANULADA`, bloqueando reactivación de anuladas)[cite: 1, 2, 3].

## Endpoints principales

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/categorias` | Crear categoría[cite: 6] |
| `PATCH` | `/categorias/:id` | Actualizar categoría[cite: 6] |
| `DELETE` | `/categorias/:id` | Eliminar categoría[cite: 6] |
| `POST` | `/clientes` | Registrar cliente[cite: 9] |
| `GET` | `/clientes?buscar=` | Listar o buscar clientes[cite: 9] |
| `GET` | `/clientes/:id` | Obtener cliente y sus ventas[cite: 9] |
| `PATCH` | `/clientes/:id` | Actualizar cliente[cite: 9] |
| `DELETE` | `/clientes/:id` | Eliminar cliente[cite: 9] |
| `POST` | `/ventas` | Crear venta en transacción (`clienteId` o `cliente`, no ambos)[cite: 1, 3] |
| `GET` | `/ventas` | Listar ventas con filtros de caja[cite: 1, 3] |
| `GET` | `/ventas/:id` | Detalle de venta con cliente y productos[cite: 1, 3] |
| `PATCH` | `/ventas/:id/estado` | Cambiar estado de venta[cite: 1, 3] |

## Variables de entorno

Crea un archivo `.env` en la raíz (ignorado por Git; usa `.env.example` como referencia)[cite: 16]:

```env
DATABASE_URL="postgresql://usuario:password@host/pos_ventas?sslmode=require"
PORT=3000
CORS_ORIGINS="http://localhost:5173,[https://tu-frontend.vercel.app](https://tu-frontend.vercel.app)"