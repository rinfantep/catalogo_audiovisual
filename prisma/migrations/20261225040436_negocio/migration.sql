-- CreateTable
CREATE TABLE "Negocio" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "nombre" TEXT NOT NULL DEFAULT 'COPIMAX',
    "direccion" TEXT NOT NULL DEFAULT '',
    "telefono" TEXT NOT NULL DEFAULT '',
    "horario" TEXT NOT NULL DEFAULT '',
    "descripcion" TEXT NOT NULL DEFAULT 'Copia de películas, series, novelas, shows, música y videos musicales.',
    "extra" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "Negocio_pkey" PRIMARY KEY ("id")
);
