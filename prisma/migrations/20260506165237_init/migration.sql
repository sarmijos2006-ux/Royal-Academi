-- CreateTable
CREATE TABLE "candidate" (
    "id" SERIAL NOT NULL,
    "Nombre_par" TEXT NOT NULL,
    "url_logo" TEXT NOT NULL,
    "descripcion" TEXT,

    CONSTRAINT "candidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "integrante" (
    "id" SERIAL NOT NULL,
    "Nombre" TEXT NOT NULL,
    "Cedula" INTEGER NOT NULL,
    "cargo" TEXT NOT NULL,
    "candidateId" INTEGER NOT NULL,

    CONSTRAINT "integrante_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "integrante" ADD CONSTRAINT "integrante_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
