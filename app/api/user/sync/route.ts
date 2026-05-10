import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, coins, token } = body;

    let user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: userId,
          user: "Demo",
          password: "",
          correo: "demo@example.com",
          carrera: "Medicina",
          level: "1",
          coins: coins !== undefined ? String(coins) : "0",
          token: token !== undefined ? String(token) : "0",
        },
      });
    } else {
      if (coins !== undefined || token !== undefined) {
        user = await prisma.user.update({
          where: { id: userId },
          data: {
            ...(coins !== undefined && { coins: String(coins) }),
            ...(token !== undefined && { token: String(token) }),
          },
        });
      }
    }

    return NextResponse.json({
      id: user.id,
      user: user.user,
      coins: user.coins,
      token: user.token,
      level: user.level,
      carrera: user.carrera,
    });
  } catch (error) {
    return NextResponse.json({ error: "Error al sincronizar usuario" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "userId requerido" }, { status: 400 });
  }

  try {
    let user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: userId,
          user: "Demo",
          password: "",
          correo: "demo@example.com",
          carrera: "Medicina",
          level: "1",
          coins: "0",
          token: "0",
        },
      });
    }

    return NextResponse.json({
      id: user.id,
      user: user.user,
      coins: user.coins,
      token: user.token,
      level: user.level,
      carrera: user.carrera,
    });
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener usuario" }, { status: 500 });
  }
}