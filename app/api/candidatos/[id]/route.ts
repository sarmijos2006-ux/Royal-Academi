import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const candidato = await prisma.candidate.findFirst({
            where: { id }
        });
        return NextResponse.json(candidato);
    } catch (error) {
        return NextResponse.json({ error: "Error al obtener el candidato" }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const deletedCandidato = await prisma.candidate.delete({
            where: { id }
        });
        return NextResponse.json(deletedCandidato);
    } catch (error) {
        return NextResponse.json({ error: "Error al eliminar el candidato" }, { status: 500 });
    }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const { name, url, description, integrantes } = await request.json();

        const updatedCandidato = await prisma.candidate.update({
            where: { id },
            data: {
                Nombre_par: name,
                url_logo: url,
                descripcion: description,
                integrantes: {
                    deleteMany: {},
                    create: (integrantes || []).map((inv: { name?: string; cedula?: string | number; Nombre?: string; Cedula?: string | number; cargo: string }) => ({
                        Nombre: inv.name || inv.Nombre,
                        Cedula: String(inv.cedula || inv.Cedula),
                        cargo: inv.cargo
                    }))
                }
            }
        });

        return NextResponse.json(updatedCandidato);
    } catch (error) {
        return NextResponse.json({ error: "Error al actualizar el candidato" }, { status: 500 });
    }
}