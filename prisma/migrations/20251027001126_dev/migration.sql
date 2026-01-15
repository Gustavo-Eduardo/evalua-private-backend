-- CreateEnum
CREATE TYPE "EvaluacionEstado" AS ENUM ('BORRADOR', 'ACTIVA', 'EN_PROGRESO', 'CERRADA');

-- CreateEnum
CREATE TYPE "TipoEscala" AS ENUM ('ESTRELLAS_3', 'ESTRELLAS_5', 'ESTRELLAS_7', 'DESLIZADOR');

-- CreateTable
CREATE TABLE "categorias_alimento" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categorias_alimento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipos_alimento" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "categoriaId" TEXT NOT NULL,
    "icono" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tipos_alimento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias_evaluacion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "esPredefinida" BOOLEAN NOT NULL DEFAULT false,
    "usuarioId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categorias_evaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cualidades" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "categoriaId" TEXT NOT NULL,
    "esPredefinida" BOOLEAN NOT NULL DEFAULT false,
    "usuarioId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cualidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipo_alimento_categorias" (
    "id" TEXT NOT NULL,
    "tipoAlimentoId" TEXT NOT NULL,
    "categoriaId" TEXT NOT NULL,
    "esRecomendada" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tipo_alimento_categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluaciones" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "estado" "EvaluacionEstado" NOT NULL DEFAULT 'BORRADOR',
    "tipoAlimentoId" TEXT NOT NULL,
    "tipoEscala" "TipoEscala" NOT NULL DEFAULT 'ESTRELLAS_5',
    "urlAcceso" TEXT NOT NULL,
    "codigoQr" TEXT,
    "usuarioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "fechaInicio" TIMESTAMP(3),
    "fechaCierre" TIMESTAMP(3),

    CONSTRAINT "evaluaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluacion_categorias" (
    "id" TEXT NOT NULL,
    "evaluacionId" TEXT NOT NULL,
    "categoriaId" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluacion_categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluacion_cualidades" (
    "id" TEXT NOT NULL,
    "evaluacionCategoriaId" TEXT NOT NULL,
    "cualidadId" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluacion_cualidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "respuestas" (
    "id" TEXT NOT NULL,
    "evaluacionId" TEXT NOT NULL,
    "identificadorEvaluado" TEXT,
    "comentario" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "respuestas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "respuestas_cualidades" (
    "id" TEXT NOT NULL,
    "respuestaId" TEXT NOT NULL,
    "evaluacionCualidadId" TEXT NOT NULL,
    "valoracion" INTEGER,
    "noApropiado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "respuestas_cualidades_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categorias_alimento_nombre_key" ON "categorias_alimento"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_alimento_nombre_key" ON "tipos_alimento"("nombre");

-- CreateIndex
CREATE INDEX "tipos_alimento_categoriaId_idx" ON "tipos_alimento"("categoriaId");

-- CreateIndex
CREATE INDEX "tipos_alimento_activo_idx" ON "tipos_alimento"("activo");

-- CreateIndex
CREATE INDEX "categorias_evaluacion_esPredefinida_idx" ON "categorias_evaluacion"("esPredefinida");

-- CreateIndex
CREATE INDEX "categorias_evaluacion_usuarioId_idx" ON "categorias_evaluacion"("usuarioId");

-- CreateIndex
CREATE INDEX "cualidades_categoriaId_idx" ON "cualidades"("categoriaId");

-- CreateIndex
CREATE INDEX "cualidades_esPredefinida_idx" ON "cualidades"("esPredefinida");

-- CreateIndex
CREATE INDEX "cualidades_usuarioId_idx" ON "cualidades"("usuarioId");

-- CreateIndex
CREATE INDEX "tipo_alimento_categorias_esRecomendada_idx" ON "tipo_alimento_categorias"("esRecomendada");

-- CreateIndex
CREATE UNIQUE INDEX "tipo_alimento_categorias_tipoAlimentoId_categoriaId_key" ON "tipo_alimento_categorias"("tipoAlimentoId", "categoriaId");

-- CreateIndex
CREATE UNIQUE INDEX "evaluaciones_urlAcceso_key" ON "evaluaciones"("urlAcceso");

-- CreateIndex
CREATE INDEX "evaluaciones_usuarioId_idx" ON "evaluaciones"("usuarioId");

-- CreateIndex
CREATE INDEX "evaluaciones_tipoAlimentoId_idx" ON "evaluaciones"("tipoAlimentoId");

-- CreateIndex
CREATE INDEX "evaluaciones_estado_idx" ON "evaluaciones"("estado");

-- CreateIndex
CREATE INDEX "evaluaciones_urlAcceso_idx" ON "evaluaciones"("urlAcceso");

-- CreateIndex
CREATE INDEX "evaluaciones_createdAt_idx" ON "evaluaciones"("createdAt");

-- CreateIndex
CREATE INDEX "evaluacion_categorias_evaluacionId_idx" ON "evaluacion_categorias"("evaluacionId");

-- CreateIndex
CREATE INDEX "evaluacion_categorias_categoriaId_idx" ON "evaluacion_categorias"("categoriaId");

-- CreateIndex
CREATE UNIQUE INDEX "evaluacion_categorias_evaluacionId_categoriaId_key" ON "evaluacion_categorias"("evaluacionId", "categoriaId");

-- CreateIndex
CREATE INDEX "evaluacion_cualidades_evaluacionCategoriaId_idx" ON "evaluacion_cualidades"("evaluacionCategoriaId");

-- CreateIndex
CREATE INDEX "evaluacion_cualidades_cualidadId_idx" ON "evaluacion_cualidades"("cualidadId");

-- CreateIndex
CREATE INDEX "respuestas_evaluacionId_idx" ON "respuestas"("evaluacionId");

-- CreateIndex
CREATE INDEX "respuestas_createdAt_idx" ON "respuestas"("createdAt");

-- CreateIndex
CREATE INDEX "respuestas_cualidades_respuestaId_idx" ON "respuestas_cualidades"("respuestaId");

-- CreateIndex
CREATE INDEX "respuestas_cualidades_evaluacionCualidadId_idx" ON "respuestas_cualidades"("evaluacionCualidadId");

-- CreateIndex
CREATE INDEX "respuestas_cualidades_noApropiado_idx" ON "respuestas_cualidades"("noApropiado");

-- AddForeignKey
ALTER TABLE "tipos_alimento" ADD CONSTRAINT "tipos_alimento_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias_alimento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cualidades" ADD CONSTRAINT "cualidades_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias_evaluacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tipo_alimento_categorias" ADD CONSTRAINT "tipo_alimento_categorias_tipoAlimentoId_fkey" FOREIGN KEY ("tipoAlimentoId") REFERENCES "tipos_alimento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tipo_alimento_categorias" ADD CONSTRAINT "tipo_alimento_categorias_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias_evaluacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluaciones" ADD CONSTRAINT "evaluaciones_tipoAlimentoId_fkey" FOREIGN KEY ("tipoAlimentoId") REFERENCES "tipos_alimento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluacion_categorias" ADD CONSTRAINT "evaluacion_categorias_evaluacionId_fkey" FOREIGN KEY ("evaluacionId") REFERENCES "evaluaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluacion_categorias" ADD CONSTRAINT "evaluacion_categorias_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias_evaluacion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluacion_cualidades" ADD CONSTRAINT "evaluacion_cualidades_evaluacionCategoriaId_fkey" FOREIGN KEY ("evaluacionCategoriaId") REFERENCES "evaluacion_categorias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluacion_cualidades" ADD CONSTRAINT "evaluacion_cualidades_cualidadId_fkey" FOREIGN KEY ("cualidadId") REFERENCES "cualidades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas" ADD CONSTRAINT "respuestas_evaluacionId_fkey" FOREIGN KEY ("evaluacionId") REFERENCES "evaluaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas_cualidades" ADD CONSTRAINT "respuestas_cualidades_respuestaId_fkey" FOREIGN KEY ("respuestaId") REFERENCES "respuestas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas_cualidades" ADD CONSTRAINT "respuestas_cualidades_evaluacionCualidadId_fkey" FOREIGN KEY ("evaluacionCualidadId") REFERENCES "evaluacion_cualidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;
