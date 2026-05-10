import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        user: true,
        correo: true,
        carrera: true,
        level: true,
        coins: true,
        token: true,
      },
    });
    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener usuario" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { coins, token, level } = body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(coins !== undefined && { coins: String(coins) }),
        ...(token !== undefined && { token: String(token) }),
        ...(level !== undefined && { level }),
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar usuario" }, { status: 500 });
  }
}