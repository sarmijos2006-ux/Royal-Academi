import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

const SHOP_ITEMS = [
  { id: "item-1", cost: 100, tokensReward: 1, name: "1 Bitc-Beaver", image: "/islands/token.png" },
  { id: "item-2", cost: 3000, tokensReward: 3, name: "3 Bitc-Beavers", image: "/islands/token.png" },
  { id: "item-3", cost: 7000, tokensReward: 7, name: "7 Bitc-Beavers", image: "/islands/token.png" },
  { id: "item-4", cost: 300, tokensReward: 2, name: "2 Bitc-Beavers", image: "/islands/token.png" },
  { id: "item-5", cost: 45, tokensReward: 5, name: "5 Bitc-Beavers", image: "/islands/token.png" },
  { id: "item-6", cost: 10000, tokensReward: 10, name: "10 Bitc-Beavers", image: "/islands/token.png" },
];

export async function GET() {
  return NextResponse.json(SHOP_ITEMS);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, itemId } = body;

    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) {
      return NextResponse.json({ error: "Item no encontrado" }, { status: 404 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
    }

    const currentCoins = parseInt(user.coins || "0") || 0;
    const currentTokens = parseInt(user.token || "0") || 0;

    if (currentCoins < item.cost) {
      return NextResponse.json({ 
        success: false, 
        message: "Coins insuficientes",
        currentCoins 
      }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        coins: String(currentCoins - item.cost),
        token: String(currentTokens + item.tokensReward),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Canjeado: +${item.tokensReward} tokens`,
      newCoins: currentCoins - item.cost,
      newTokens: currentTokens + item.tokensReward,
    });
  } catch (error) {
    return NextResponse.json({ error: "Error al procesar compra" }, { status: 500 });
  }
}