"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useUser } from "@/app/context/UserContext";
import WalletConnect, { SolanaBalance, TokenBalance } from "@/app/components/solana/WalletConnect";
import { MINT_ADDRESS, GAME_TOKEN_CONFIG } from "@/app/lib/solana-purchase";

export default function TiendaPage() {
  const { user, isLoading, refreshUser } = useUser();
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [userCoins, setUserCoins] = useState(0);
  const [userTokens, setUserTokens] = useState(0);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [amountToBuy, setAmountToBuy] = useState(1);

  useEffect(() => {
    const stored = localStorage.getItem("solanaWallet");
    if (stored) setWalletAddress(stored);
  }, []);

  useEffect(() => {
    if (user && !isLoading) {
      setUserCoins(parseInt(user.coins || "0"));
      setUserTokens(parseInt(user.token || "0"));
    }
  }, [user, isLoading]);

  const totalCost = amountToBuy * GAME_TOKEN_CONFIG.pricePerToken;
  const canBuy = userCoins >= totalCost && walletAddress;

  const handleBuyTokens = async () => {
    if (!user || !walletAddress || !canBuy) return;
    
    setBuying(true);
    
    try {
      const newCoins = userCoins - totalCost;
      
      const res = await fetch("/api/user/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          coins: newCoins,
          token: userTokens + amountToBuy,
        }),
      });

      if (res.ok) {
        await refreshUser();
        setUserCoins(newCoins);
        setUserTokens(userTokens + amountToBuy);
        setMessage({ 
          type: "success", 
          text: `¡Tokens comprados! +${amountToBuy} tokens Solana` 
        });
        
        localStorage.setItem("pendingPurchase", JSON.stringify({
          wallet: walletAddress,
          amount: amountToBuy,
          timestamp: Date.now(),
        }));
      } else {
        setMessage({ type: "error", text: "Error al procesar compra" });
      }
    } catch {
      setMessage({ type: "error", text: "Error de conexión" });
    }

    setBuying(false);
    setTimeout(() => setMessage(null), 3000);
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center bg-black text-white">Cargando...</div>;
  }

  return (
    <main className="relative h-screen w-full overflow-hidden bg-black">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/principal2-bg.png')" }}
      />

      {message && (
        <div className={`absolute left-1/2 top-[8%] z-50 -translate-x-1/2 rounded-xl px-6 py-3 text-lg font-black shadow-xl ${
          message.type === "success" ? "bg-green-500/90 text-white" : "bg-red-500/90 text-white"
        }`}>
          {message.text}
        </div>
      )}

      <div className="absolute left-[3%] top-[14%] z-20 space-y-3">
        <div className="flex items-center gap-3 rounded-2xl border-2 border-[#f4c866]/70 bg-[#3b2a1e]/80 px-3 py-3 shadow-xl backdrop-blur-md">
          <span className="text-3xl">🪙</span>
          <div>
            <p className="text-xs font-black uppercase text-[#f4c866]">Monedas</p>
            <p className="text-2xl font-black text-white">{userCoins}</p>
          </div>
        </div>

        <div className="flex min-h-[95px] items-center gap-1 rounded-2xl border-2 border-[#37e0c9]/70 bg-[#3b2a1e]/80 px-2 py-3 shadow-xl backdrop-blur-md">
          <img
            src="/tokenn.png"
            alt="Token"
            className="mt-1 h-[65px] w-[65px] object-contain drop-shadow-xl"
          />
          <div>
            <p className="text-xs font-black uppercase text-[#37e0c9]">Tokens</p>
            <p className="text-2xl font-black text-white">{userTokens}</p>
          </div>
        </div>
      </div>

      <div className="absolute right-[5%] top-[4%] z-20 flex items-center gap-3">
        <SolanaBalance walletAddress={walletAddress} />
        <TokenBalance walletAddress={walletAddress} mintAddress={MINT_ADDRESS} />
        <WalletConnect onConnected={setWalletAddress} />
      </div>


      <Link
        href="/components/principal"
        className="absolute left-[3%] top-[4%] z-20 flex items-center gap-2 rounded-2xl bg-[#3b2a1e]/80 px-5 py-3 font-black text-white shadow-xl transition hover:scale-105"
      >
        <ArrowLeft size={22} />
        Volver
      </Link>

      <section className="absolute inset-0">
        <div className="flex h-full flex-col items-center justify-center">
          <div className="rounded-2xl border-2 border-[#9945FF]/50 bg-[#2a1a0e]/90 p-8 shadow-2xl backdrop-blur-md">
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-black text-[#9945FF]">COMPRAR TOKENS</h2>
              <p className="mt-2 text-sm text-gray-400">Usa tus monedas del juego para comprar tokens de tu smart contract</p>
            </div>

            <div className="mb-6 flex items-center justify-center gap-4">
              <div className="text-center">
                <p className="text-xs text-gray-400">Costo por token</p>
                <p className="text-2xl font-black text-[#f4c866]">{GAME_TOKEN_CONFIG.pricePerToken}</p>
                <p className="text-xs text-gray-500">monedas</p>
              </div>
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-sm font-bold text-gray-300">Cantidad de tokens:</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setAmountToBuy(Math.max(1, amountToBuy - 1))}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3b2a1e] text-2xl font-bold text-white transition hover:bg-[#4d443c]"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={amountToBuy}
                  onChange={(e) => setAmountToBuy(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                  className="w-24 rounded-xl border-2 border-[#9945FF]/50 bg-[#1a1a2e] px-4 py-3 text-center text-xl font-black text-white focus:border-[#9945FF] focus:outline-none"
                />
                <button
                  onClick={() => setAmountToBuy(Math.min(100, amountToBuy + 1))}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3b2a1e] text-2xl font-bold text-white transition hover:bg-[#4d443c]"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mb-6 rounded-xl bg-[#3b2a1e]/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Total a pagar:</span>
                <span className="text-xl font-black text-[#f4c866]">{totalCost} monedas</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-gray-400">Tokens a recibir:</span>
                <span className="text-xl font-black text-[#37e0c9]">+{amountToBuy} tokens</span>
              </div>
            </div>

            {!walletAddress && (
              <div className="mb-4 rounded-xl border-2 border-yellow-500/50 bg-yellow-500/10 p-4 text-center">
                <p className="text-sm text-yellow-400">Conecta tu wallet de Solana para completar la compra</p>
              </div>
            )}

            <button
              onClick={handleBuyTokens}
              disabled={buying || !canBuy}
              className={`w-full rounded-xl border-2 px-6 py-4 text-lg font-black transition ${
                canBuy
                  ? "border-[#9945FF] bg-gradient-to-b from-[#9945FF] to-[#7B2FBE] text-white hover:scale-[1.02]"
                  : "border-gray-600 bg-gray-700 text-gray-400"
              }`}
            >
              {buying ? "Procesando..." : !walletAddress ? "Conectar Wallet" : !canBuy ? "Sin Monedas" : "COMPRAR"}
            </button>

            <p className="mt-4 text-center text-xs text-gray-500">
              {walletAddress 
                ? `Wallet: ${walletAddress.substring(0, 12)}...`
                : "No hay wallet conectada"
              }
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}