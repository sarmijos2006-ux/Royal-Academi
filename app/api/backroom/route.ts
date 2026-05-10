import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  try {
    const rooms = await prisma.room.findMany({
      include: { puzzles: true },
      orderBy: { order: "asc" },
    });
    return NextResponse.json(rooms);
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener rooms" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, roomId, puzzleId, completed, coinsEarned } = body;

    const progress = await prisma.userProgress.upsert({
      where: {
        userId_roomId: {
          userId,
          roomId,
        },
      },
      update: {
        puzzleId,
        completed,
        coinsEarned,
      },
      create: {
        userId,
        roomId,
        puzzleId,
        completed,
        coinsEarned,
      },
    });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user && coinsEarned) {
      const currentCoins = parseInt(user.coins || "0") || 0;
      await prisma.user.update({
        where: { id: userId },
        data: { coins: String(currentCoins + coinsEarned) },
      });
    }

    return NextResponse.json(progress);
  } catch (error) {
    return NextResponse.json({ error: "Error al guardar progreso" }, { status: 500 });
  }
}