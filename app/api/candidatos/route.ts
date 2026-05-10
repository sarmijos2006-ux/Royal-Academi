import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
    try {
        const candidatos = await prisma.candidate.findMany({
            include: { integrantes: true }
        });
        return NextResponse.json(candidatos);
    } catch (error) {
        return NextResponse.json({ error: "Error al obtener los candidatos" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { Nombre_par, url_logo, descripcion, integrantes } = body;

        const integrantesData = (integrantes || []).map((inv: { name?: string; cedula?: string | number; Nombre?: string; Cedula?: string | number; cargo: string }) => ({
            Nombre: inv.name || inv.Nombre,
            Cedula: String(inv.cedula || inv.Cedula),
            cargo: inv.cargo
        }));

        const newCandidato = await prisma.candidate.create({
            data: {
                Nombre_par,
                url_logo,
                descripcion,
                integrantes: {
                    create: integrantesData
                }
            },
            include: { integrantes: true }
        });
        return NextResponse.json(newCandidato);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Error al crear el candidato" }, { status: 500 });
    }
}