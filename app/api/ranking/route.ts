import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

const MOCK_RANKING = [
  { position: 1, name: "CryptoKing", coins: 15000, avatar: "👑" },
  { position: 2, name: "BlockMaster", coins: 12500, avatar: "🥈" },
  { position: 3, name: "SolanaStar", coins: 10000, avatar: "🥉" },
  { position: 4, name: "TokenHunter", coins: 8000, avatar: "🎯" },
  { position: 5, name: "BlockchainPro", coins: 6500, avatar: "⚡" },
  { position: 6, name: "DeFiWizard", coins: 5000, avatar: "🧙" },
  { position: 7, name: "NFTHunter", coins: 4500, avatar: "🎨" },
  { position: 8, name: "Web3Gamer", coins: 4000, avatar: "🎮" },
  { position: 9, name: "CryptoRookie", coins: 3500, avatar: "🌱" },
  { position: 10, name: "BeavCoinFan", coins: 3000, avatar: "🦫" },
];

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        user: true,
        coins: true,
      },
      orderBy: {
        coins: "desc",
      },
      take: 20,
    });

    const rankingWithAvatar = users.map((user, index) => {
      const mockItem = MOCK_RANKING[index] || { avatar: "🎮" };
      return {
        position: index + 1,
        name: user.user || `Usuario ${index + 1}`,
        coins: parseInt(user.coins || "0"),
        avatar: mockItem.avatar,
      };
    });

    const combinedRanking = [...rankingWithAvatar, ...MOCK_RANKING.slice(rankingWithAvatar.length)]
      .sort((a, b) => b.coins - a.coins)
      .slice(0, 20)
      .map((item, index) => ({ ...item, position: index + 1 }));

    return NextResponse.json(combinedRanking);
  } catch (error) {
    return NextResponse.json(MOCK_RANKING);
  }
}