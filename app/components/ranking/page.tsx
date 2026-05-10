"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Trophy, Medal, Crown } from "lucide-react";
import { useUser } from "@/app/context/UserContext";

interface RankingUser {
  position: number;
  name: string;
  coins: number;
  avatar: string;
}

export default function RankingPage() {
  const { user } = useUser();
  const [ranking, setRanking] = useState<RankingUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/ranking")
      .then((res) => res.json())
      .then((data) => {
        setRanking(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const userPosition = user 
    ? ranking.findIndex((r) => r.name === user.user) + 1 
    : 0;

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#1a1a2e] to-[#16213e]">
      <div className="absolute inset-0 bg-[url('/principal-bg.png')] bg-cover bg-center opacity-30" />
      
      <Link 
        href="/components/principal" 
        className="absolute left-2 md:left-[3%] top-2 md:top-[4%] z-20 flex items-center gap-1 md:gap-2 rounded-xl md:rounded-2xl bg-[#3b2a1e]/80 px-2 md:px-5 py-2 md:py-3 font-black text-xs md:text-base text-white shadow-xl transition hover:scale-105"
      >
        <ArrowLeft size={16} />
        <span className="hidden md:inline">Volver</span>
      </Link>

      <div className="relative z-10 mx-auto max-w-4xl px-2 md:px-4 py-12 md:py-20">
        <div className="mb-6 md:mb-12 text-center">
          <div className="mb-2 md:mb-4 flex justify-center">
            <Trophy size={40} className="text-yellow-400 drop-shadow-lg" />
          </div>
          <h1 className="text-2xl md:text-4xl font-black uppercase tracking-widest text-yellow-400 drop-shadow-lg">
            Ranking
          </h1>
          <p className="mt-1 md:mt-2 text-sm md:text-lg text-gray-300">Los mejores jugadores</p>
        </div>

        {loading ? (
          <div className="text-center text-white">Cargando...</div>
        ) : (
          <div className="space-y-2 md:space-y-4">
            {ranking.map((userRank, index) => (
              <div
                key={userRank.position}
                className={`flex items-center gap-2 md:gap-4 rounded-xl md:rounded-2xl border-2 p-2 md:p-4 shadow-xl backdrop-blur-md ${
                  index === 0
                    ? "border-yellow-400 bg-yellow-400/20"
                    : index === 1
                    ? "border-gray-300 bg-gray-300/20"
                    : index === 2
                    ? "border-amber-600 bg-amber-600/20"
                    : "border-[#37e0c9]/30 bg-[#1a1a2e]/60"
                }`}
              >
                <div className="flex h-8 md:h-12 w-8 md:w-12 items-center justify-center rounded-full bg-[#3b2a1e] text-sm md:text-2xl font-black">
                  {userRank.avatar}
                </div>
                
                <div className="flex-1">
                  <p className="text-sm md:text-lg font-black text-white">
                    {userRank.position}. {userRank.name}
                  </p>
                  <p className="text-sm text-gray-400">
                    {userRank.coins.toLocaleString()} puntos
                  </p>
                </div>
                
                {index === 0 && <Crown size={32} className="text-yellow-400" />}
                {index === 1 && <Medal size={28} className="text-gray-300" />}
                {index === 2 && <Medal size={28} className="text-amber-600" />}
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-gray-400">
            Tu posición: <span className="font-black text-[#37e0c9]">
              {userPosition > 0 ? `#${userPosition}` : "No rankeado"}
            </span>
          </p>
        </div>
      </div>
    </main>
  );
}