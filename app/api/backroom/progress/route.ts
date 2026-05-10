import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "userId requerido" }, { status: 400 });
  }

  try {
    const progress = await prisma.userProgress.findMany({
      where: { userId },
      include: { 
        room: {
          include: { puzzles: true }
        } 
      },
    });
    return NextResponse.json(progress);
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener progreso" }, { status: 500 });
  }
}