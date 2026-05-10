import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { puzzleId, userAnswer, userId } = body;

    const puzzle = await prisma.puzzle.findUnique({
      where: { id: puzzleId },
    });

    if (!puzzle) {
      return NextResponse.json({ error: "Puzzle no encontrado" }, { status: 404 });
    }

    const isCorrect = userAnswer.toLowerCase().trim() === puzzle.answer.toLowerCase().trim();

    if (isCorrect) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        const currentCoins = parseInt(user.coins || "0") || 0;
        await prisma.user.update({
          where: { id: userId },
          data: { coins: String(currentCoins + puzzle.coinsReward) },
        });
      }

      return NextResponse.json({
        correct: true,
        coinsReward: puzzle.coinsReward,
      });
    }

    return NextResponse.json({ correct: false });
  } catch (error) {
    return NextResponse.json({ error: "Error al verificar respuesta" }, { status: 500 });
  }
}