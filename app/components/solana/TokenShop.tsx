"use client";

import { useState } from "react";
import { Coins, Gem, ArrowRight, Check, X } from "lucide-react";
import { useUser } from "@/app/context/UserContext";

interface TokenItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  tokenReward: number;
  rarity: "common" | "rare" | "epic" | "legendary";
}

const TOKEN_ITEMS: TokenItem[] = [
  { id: "sol-badge", name: "Solana Badge", description: "Representa tu conexión con Solana", icon: "◎", cost: 500, tokenReward: 1, rarity: "common" },
  { id: "beaver-coin", name: "Beaver Coin", description: "Moneda exclusiva del ecosistema", icon: "🦫", cost: 1000, tokenReward: 2, rarity: "common" },
  { id: "crypto-gem", name: "Crypto Gem", description: "Gema brillante del blockchain", icon: "💎", cost: 2500, tokenReward: 5, rarity: "rare" },
  { id: "web3-crown", name: "Web3 Crown", description: "Corona de la nueva era digital", icon: "👑", cost: 5000, tokenReward: 10, rarity: "epic" },
  { id: "genesis-token", name: "Genesis Token", description: "Token de la primera generación", icon: "🌟", cost: 10000, tokenReward: 25, rarity: "legendary" },
];

const rarityColors = {
  common: { border: "border-gray-400", bg: "bg-gray-100", text: "text-gray-600", glow: "shadow-gray-400" },
  rare: { border: "border-blue-400", bg: "bg-blue-100", text: "text-blue-600", glow: "shadow-blue-400" },
  epic: { border: "border-purple-400", bg: "bg-purple-100", text: "text-purple-600", glow: "shadow-purple-400" },
  legendary: { border: "border-yellow-400", bg: "bg-yellow-100", text: "text-yellow-600", glow: "shadow-yellow-400" },
};

export default function TokenShop() {
  const { user, refreshUser } = useUser();
  const [selectedToken, setSelectedToken] = useState<TokenItem | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const userCoins = parseInt(user?.coins || "0");
  const userTokens = parseInt(user?.token || "0");

  const handleClaim = async () => {
    if (!selectedToken || !user) return;
    setClaiming(true);

    if (userCoins < selectedToken.cost) {
      setMessage({ type: "error", text: "Monedas insuficientes" });
      setClaiming(false);
      setTimeout(() => setMessage(null), 2000);
      return;
    }

    try {
      const newCoins = userCoins - selectedToken.cost;
      const newTokens = userTokens + selectedToken.tokenReward;

      const res = await fetch("/api/user/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          coins: newCoins,
          token: newTokens,
        }),
      });

      if (res.ok) {
        await refreshUser();
        setMessage({ type: "success", text: `¡Canjeado! +${selectedToken.tokenReward} tokens` });
        setSelectedToken(null);
      } else {
        setMessage({ type: "error", text: "Error al procesar" });
      }
    } catch {
      setMessage({ type: "error", text: "Error de conexión" });
    }

    setClaiming(false);
    setTimeout(() => setMessage(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black text-[#f4c866]">TOKEN SHOP</h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Coins className="text-[#f4c866]" size={16} />
            <span className="text-sm font-bold text-white">{userCoins}</span>
          </div>
          <div className="flex items-center gap-1">
            <Gem className="text-[#37e0c9]" size={16} />
            <span className="text-sm font-bold text-white">{userTokens}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {TOKEN_ITEMS.map((token) => {
          const colors = rarityColors[token.rarity];
          const canAfford = userCoins >= token.cost;

          return (
            <div
              key={token.id}
              onClick={() => setSelectedToken(token)}
              className={`relative cursor-pointer rounded-xl border-2 ${colors.border} ${colors.bg} p-4 transition-all hover:scale-[1.02] ${canAfford ? "opacity-100" : "opacity-60"}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-lg ${colors.glow}`}>
                    {token.icon}
                  </div>
                  <div>
                    <p className={`font-black ${colors.text}`}>{token.name}</p>
                    <p className="text-xs text-gray-500">{token.description}</p>
                    <p className="mt-1 text-xs font-bold uppercase text-gray-400">{token.rarity}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-[#f4c866]">{token.cost}</p>
                  <p className="text-xs text-gray-500">monedas</p>
                  <p className="mt-1 text-sm font-bold text-[#37e0c9]">+{token.tokenReward} tokens</p>
                </div>
              </div>

              {!canAfford && (
                <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/30">
                  <span className="text-sm font-bold text-white">SIN MONEDAS</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selectedToken && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="relative w-full max-w-sm rounded-2xl border-2 border-[#f4c866] bg-[#2a1a0e] p-6 shadow-2xl">
            <button
              onClick={() => setSelectedToken(null)}
              className="absolute right-2 top-2 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white text-4xl shadow-lg">
                {selectedToken.icon}
              </div>
              <h4 className="text-xl font-black text-white">{selectedToken.name}</h4>
              <p className="mt-1 text-sm text-gray-400">{selectedToken.description}</p>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4">
              <div className="flex items-center gap-2 rounded-xl bg-[#3b2a1e] px-4 py-2">
                <Coins className="text-[#f4c866]" size={18} />
                <span className="font-black text-white">{selectedToken.cost}</span>
              </div>
              <ArrowRight className="text-gray-400" size={20} />
              <div className="flex items-center gap-2 rounded-xl bg-[#1a1a2e] px-4 py-2">
                <span className="text-2xl">{selectedToken.icon}</span>
                <span className="font-black text-[#37e0c9]">+{selectedToken.tokenReward}</span>
              </div>
            </div>

            {message && (
              <div className={`mt-4 rounded-xl p-3 text-center text-sm font-bold ${
                message.type === "success" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
              }`}>
                {message.text}
              </div>
            )}

            <button
              onClick={handleClaim}
              disabled={claiming || userCoins < selectedToken.cost}
              className="mt-6 w-full rounded-xl border-2 border-[#f4c866] bg-gradient-to-b from-[#37e0c9] to-[#0ea98e] py-3 text-lg font-black text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {claiming ? "..." : userCoins < selectedToken.cost ? "SIN MONEDAS" : "CANGEAR"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}