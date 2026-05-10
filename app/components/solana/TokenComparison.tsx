"use client";

import { useState, useEffect } from "react";
import { Coins, Gem } from "lucide-react";
import { useUser } from "@/app/context/UserContext";
import { getSolanaTokenBalance, formatTokenAmount } from "@/app/lib/solana-tokens";

interface TokenComparisonProps {
  className?: string;
}

export default function TokenComparison({ className = "" }: TokenComparisonProps) {
  const { user } = useUser();
  const [solanaBalance, setSolanaBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchSolanaTokens() {
      if (!user) return;
      
      setLoading(true);
      try {
        const walletAddress = localStorage.getItem("solanaWallet");
        if (walletAddress) {
          const balance = await getSolanaTokenBalance(walletAddress);
          setSolanaBalance(balance.amount);
        }
      } catch (error) {
        console.error("Error fetching Solana balance:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchSolanaTokens();
  }, [user]);

  const gameTokens = parseInt(user?.token || "0");
  const solanaFormatted = formatTokenAmount(solanaBalance);
  const isEqual = gameTokens === parseFloat(solanaFormatted);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex items-center justify-between rounded-xl border-2 border-[#37e0c9]/50 bg-[#1a1a2e]/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <Gem className="text-[#37e0c9]" size={18} />
          <span className="text-xs font-bold text-gray-300">Tokens Juego</span>
        </div>
        <span className="text-lg font-black text-white">{gameTokens}</span>
      </div>

      <div className="flex items-center justify-between rounded-xl border-2 border-[#9945FF]/50 bg-[#1a1a2e]/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm">◎</span>
          <span className="text-xs font-bold text-gray-300">Tokens Solana</span>
        </div>
        <span className="text-lg font-black text-white">
          {loading ? "..." : solanaFormatted}
        </span>
      </div>

      <div className={`flex items-center justify-between rounded-xl px-4 py-2 ${
        isEqual 
          ? "border-2 border-green-500/50 bg-green-500/10" 
          : "border-2 border-yellow-500/50 bg-yellow-500/10"
      }`}>
        <span className="text-xs font-medium text-gray-400">Estado</span>
        <span className={`text-xs font-bold ${
          isEqual ? "text-green-400" : "text-yellow-400"
        }`}>
          {loading ? "Verificando..." : isEqual ? "✓ Sincronizado" : "⚠ Diferencia"}
        </span>
      </div>
    </div>
  );
}

export function TokenBalanceDisplay({ className = "" }: { className?: string }) {
  const { user } = useUser();
  const [solanaBalance, setSolanaBalance] = useState({ formatted: "0.00", hasTokens: false });

  useEffect(() => {
    async function fetchBalance() {
      const wallet = localStorage.getItem("solanaWallet");
      if (wallet) {
        const balance = await getSolanaTokenBalance(wallet);
        setSolanaBalance(balance);
      }
    }
    fetchBalance();
  }, []);

  return (
    <div className={`flex items-center gap-2 rounded-lg bg-[#4d443c] px-3 py-2 ${className}`}>
      <span className="text-sm">◎</span>
      <span className="text-sm font-bold text-[#fff7e6]">
        {solanaBalance.formatted}
      </span>
    </div>
  );
}