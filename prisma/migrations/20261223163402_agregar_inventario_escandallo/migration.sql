-- CreateEnum
CREATE TYPE "unidad_medida" AS ENUM ('KG', 'G', 'L', 'ML', 'UNIDAD');

-- CreateEnum
CREATE TYPE "tipo_movimiento" AS ENUM ('ENTRADA_COMPRA', 'SALIDA_VENTA', 'SALIDA_CONSUMO', 'MERMA', 'AJUSTE');

-- CreateTable
CREATE TABLE "categorias_insumo" (
    "id_categoria_insumo" SERIAL NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "categorias_insumo_pkey" PRIMARY KEY ("id_categoria_insumo")
);

-- CreateTable
CREATE TABLE "insumos" (
    "id_insumo" SERIAL NOT NULL,
    "id_categoria_insumo" INTEGER NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "unidad_medida" "unidad_medida" NOT NULL,
    "stock_actual" DECIMAL(12,4) NOT NULL DEFAULT 0,
    "stock_minimo" DECIMAL(12,4) NOT NULL DEFAULT 0,
    "costo_promedio" DECIMAL(10,4) NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "insumos_pkey" PRIMARY KEY ("id_insumo")
);

-- CreateTable
CREATE TABLE "recetas" (
    "id_receta" SERIAL NOT NULL,
    "id_producto" INTEGER NOT NULL,
    "id_insumo" INTEGER NOT NULL,
    "cantidad" DECIMAL(12,4) NOT NULL,

    CONSTRAINT "recetas_pkey" PRIMARY KEY ("id_receta")
);

-- CreateTable
CREATE TABLE "movimientos_inventario" (
    "id_movimiento" SERIAL NOT NULL,
    "id_insumo" INTEGER NOT NULL,
    "id_venta" INTEGER,
    "tipo" "tipo_movimiento" NOT NULL,
    "cantidad" DECIMAL(12,4) NOT NULL,
    "costo_total" DECIMAL(10,2),
    "motivo" VARCHAR(255),
    "fecha" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movimientos_inventario_pkey" PRIMARY KEY ("id_movimiento")
);

-- CreateIndex
CREATE UNIQUE INDEX "categorias_insumo_nombre_key" ON "categorias_insumo"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "insumos_nombre_key" ON "insumos"("nombre");

-- CreateIndex
CREATE INDEX "insumos_id_categoria_insumo_idx" ON "insumos"("id_categoria_insumo");

-- CreateIndex
CREATE INDEX "recetas_id_producto_idx" ON "recetas"("id_producto");

-- CreateIndex
CREATE INDEX "recetas_id_insumo_idx" ON "recetas"("id_insumo");

-- CreateIndex
CREATE UNIQUE INDEX "recetas_id_producto_id_insumo_key" ON "recetas"("id_producto", "id_insumo");

-- CreateIndex
CREATE INDEX "movimientos_inventario_id_insumo_idx" ON "movimientos_inventario"("id_insumo");

-- CreateIndex
CREATE INDEX "movimientos_inventario_id_venta_idx" ON "movimientos_inventario"("id_venta");

-- CreateIndex
CREATE INDEX "movimientos_inventario_fecha_idx" ON "movimientos_inventario"("fecha");

-- CreateIndex
CREATE INDEX "movimientos_inventario_tipo_idx" ON "movimientos_inventario"("tipo");

-- AddForeignKey
ALTER TABLE "insumos" ADD CONSTRAINT "insumos_id_categoria_insumo_fkey" FOREIGN KEY ("id_categoria_insumo") REFERENCES "categorias_insumo"("id_categoria_insumo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recetas" ADD CONSTRAINT "recetas_id_producto_fkey" FOREIGN KEY ("id_producto") REFERENCES "productos"("id_producto") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recetas" ADD CONSTRAINT "recetas_id_insumo_fkey" FOREIGN KEY ("id_insumo") REFERENCES "insumos"("id_insumo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movimientos_inventario" ADD CONSTRAINT "movimientos_inventario_id_insumo_fkey" FOREIGN KEY ("id_insumo") REFERENCES "insumos"("id_insumo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movimientos_inventario" ADD CONSTRAINT "movimientos_inventario_id_venta_fkey" FOREIGN KEY ("id_venta") REFERENCES "ventas"("id_venta") ON DELETE SET NULL ON UPDATE CASCADE;
