"use client";

import { useState, useEffect } from "react";
import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";
import { getSolanaTokenBalance, formatTokenAmount, MINT_ADDRESS } from "@/app/lib/solana-purchase";

interface WalletConnectProps {
  onConnected?: (publicKey: string) => void;
}

export default function WalletConnect({ onConnected }: WalletConnectProps) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("solanaWallet");
    if (stored) {
      setWalletAddress(stored);
      onConnected?.(stored);
    }
  }, [onConnected]);

  const connectWallet = async () => {
    setLoading(true);
    try {
      if (typeof window !== "undefined" && (window as any).solana) {
        const response = await (window as any).solana.connect();
        const address = response.publicKey.toString();
        setWalletAddress(address);
        localStorage.setItem("solanaWallet", address);
        onConnected?.(address);
      } else {
        const demoWallet = "DemoWallet_" + Math.random().toString(36).substring(2, 15);
        setWalletAddress(demoWallet);
        localStorage.setItem("solanaWallet", demoWallet);
        onConnected?.(demoWallet);
      }
    } catch (error) {
      console.error("Error connecting wallet:", error);
    }
    setLoading(false);
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    localStorage.removeItem("solanaWallet");
  };

  if (walletAddress) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-[#3b2a1e] px-3 py-2">
        <div className="h-2 w-2 rounded-full bg-green-400" />
        <span className="text-xs font-bold text-white">
          {walletAddress.substring(0, 8)}...{walletAddress.substring(walletAddress.length - 4)}
        </span>
        <button
          onClick={disconnectWallet}
          className="ml-2 text-xs text-red-400 hover:text-red-300"
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connectWallet}
      disabled={loading}
      className="rounded-xl border-2 border-[#9945FF] bg-gradient-to-b from-[#9945FF] to-[#7B2FBE] px-4 py-2 text-sm font-bold text-white shadow-lg transition hover:scale-105 disabled:opacity-50"
    >
      {loading ? "..." : "🔗 Conectar Wallet"}
    </button>
  );
}

interface SolanaBalanceProps {
  walletAddress: string | null;
}

export function SolanaBalance({ walletAddress }: SolanaBalanceProps) {
  const [balance, setBalance] = useState("0.0000");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchBalance() {
      if (!walletAddress) return;
      
      setLoading(true);
      try {
        const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
        const pubkey = new PublicKey(walletAddress);
        const bal = await connection.getBalance(pubkey);
        setBalance((bal / 1e9).toFixed(4));
      } catch {
        setBalance("0.0000");
      }
      setLoading(false);
    }
    
    fetchBalance();
    const interval = setInterval(fetchBalance, 30000);
    return () => clearInterval(interval);
  }, [walletAddress]);

  return (
    <div className="flex items-center gap-1 rounded-xl bg-[#3b2a1e]/80 px-3 py-1">
      <span className="text-xs text-gray-400">SOL:</span>
      <span className="text-sm font-bold text-white">{loading ? "..." : balance}</span>
    </div>
  );
}

interface TokenBalanceProps {
  walletAddress: string | null;
  mintAddress?: string;
}

export function TokenBalance({ walletAddress, mintAddress = MINT_ADDRESS }: TokenBalanceProps) {
  const [balance, setBalance] = useState("0.0000");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchBalance() {
      if (!walletAddress) return;
      
      setLoading(true);
      try {
        const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
        const pubkey = new PublicKey(walletAddress);
        const rawBalance = await getSolanaTokenBalance(connection, pubkey, mintAddress);
        setBalance(formatTokenAmount(rawBalance));
      } catch {
        setBalance("0.0000");
      }
      setLoading(false);
    }
    
    fetchBalance();
    const interval = setInterval(fetchBalance, 15000);
    return () => clearInterval(interval);
  }, [walletAddress, mintAddress]);

  return (
    <div className="flex items-center gap-1 rounded-xl bg-[#3b2a1e]/80 px-3 py-1">
      <span className="text-xs text-[#9945FF]">🪙:</span>
      <span className="text-sm font-bold text-white">{loading ? "..." : balance}</span>
    </div>
  );
}