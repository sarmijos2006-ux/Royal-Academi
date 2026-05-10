"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Lock, Unlock, Coins, X } from "lucide-react";
import { useUser } from "@/app/context/UserContext";

interface Puzzle {
  id: string;
  question: string;
  answer: string;
  coinsReward: number;
}

interface Room {
  id: string;
  name: string;
  description: string;
  image: string;
  order: number;
  puzzles: Puzzle[];
}

const FALLBACK_ROOMS: Room[] = [
  {
    id: "room-1",
    name: "Sala de Triaje",
    description: "El pasillo del hospital... encuentra la salida",
    image: "/room1.png",
    order: 1,
    puzzles: [
      { id: "p1", question: "Ógano que filtra la sangre y produce orina", answer: "riñón", coinsReward: 50 },
      { id: "p2", question: "Célula sanguínea que combate infecciones", answer: "glóbulo blanco", coinsReward: 50 },
    ],
  },
  {
    id: "room-2",
    name: "Laboratorio Clínico",
    description: "Análisis y experimentos médicos...",
    image: "/room2.png",
    order: 2,
    puzzles: [
      { id: "p3", question: "Elemento químico presente en la sal que regulates la presión", answer: "sodio", coinsReward: 75 },
      { id: "p4", question: "Vitamina que se obtiene del sol y fortalece los huesos", answer: "vitamina d", coinsReward: 75 },
    ],
  },
  {
    id: "room-3",
    name: " Quirófano",
    description: "El corazón del hospital",
    image: "/room3.png",
    order: 3,
    puzzles: [
      { id: "p5", question: "Músculo que bombea la sangre al cuerpo", answer: "corazón", coinsReward: 100 },
      { id: "p6", question: "Sistema del cuerpo que incluye el cerebro y la médula espinal", answer: "sistema nervioso", coinsReward: 100 },
    ],
  },
];

export default function BackroomPage() {
  const { user, isLoading, syncUserToDb } = useUser();
  const [currentRoom, setCurrentRoom] = useState(0);
  const [currentPuzzle, setCurrentPuzzle] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [showPuzzle, setShowPuzzle] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [userCoins, setUserCoins] = useState(0);
  const [completedRooms, setCompletedRooms] = useState<string[]>([]);
  const [completedPuzzles, setCompletedPuzzles] = useState<string[]>([]);
  const [rooms, setRooms] = useState<Room[]>(FALLBACK_ROOMS);

  useEffect(() => {
    fetch("/api/rooms")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mappedRooms = data.map((r: any) => ({
            id: r.id,
            name: r.name,
            description: r.description,
            image: r.image,
            order: r.order,
            puzzles: r.puzzles || [],
          }));
          setRooms(mappedRooms);
        }
      })
      .catch((err) => console.error("Error loading rooms:", err));
  }, []);

  const room = rooms[currentRoom];
  const puzzle = room.puzzles[currentPuzzle];

  useEffect(() => {
    if (user && !isLoading) {
      setUserCoins(parseInt(user.coins || "0"));
      const savedProgress = localStorage.getItem("backroom-progress");
      if (savedProgress) {
        const { completedRooms, completedPuzzles } = JSON.parse(savedProgress);
        setCompletedRooms(completedRooms || []);
        setCompletedPuzzles(completedPuzzles || []);
      } else {
        setCompletedRooms([]);
        setCompletedPuzzles([]);
      }
    }
  }, [user, isLoading]);

  const saveProgress = (newCompletedRooms: string[], newCompletedPuzzles: string[]) => {
    localStorage.setItem(
      "backroom-progress",
      JSON.stringify({ completedRooms: newCompletedRooms, completedPuzzles: newCompletedPuzzles })
    );
  };

  const checkAnswer = async () => {
    if (!puzzle || !user) return;

    const isCorrect = userAnswer.toLowerCase().trim() === puzzle.answer.toLowerCase().trim();

    if (isCorrect) {
      const newCompletedPuzzles = [...completedPuzzles, puzzle.id];
      const newCoins = userCoins + puzzle.coinsReward;
      setUserCoins(newCoins);
      
      await syncUserToDb(newCoins);
      
      setFeedback({ type: "success", message: `¡Correcto! +${puzzle.coinsReward} coins` });
      setCompletedPuzzles(newCompletedPuzzles);
      saveProgress(completedRooms, newCompletedPuzzles);

      setTimeout(() => {
        setFeedback(null);
        nextPuzzle();
      }, 1500);
    } else {
      setFeedback({ type: "error", message: "Incorrecto. Intenta de nuevo." });
      setTimeout(() => setFeedback(null), 2000);
    }
    setUserAnswer("");
  };

  const nextPuzzle = () => {
    if (currentPuzzle < room.puzzles.length - 1) {
      setCurrentPuzzle(currentPuzzle + 1);
      setShowPuzzle(false);
    } else {
      const newCompletedRooms = [...completedRooms, room.id];
      setCompletedRooms(newCompletedRooms);
      saveProgress(newCompletedRooms, completedPuzzles);
      
      if (currentRoom < rooms.length - 1) {
        setCurrentRoom(currentRoom + 1);
        setCurrentPuzzle(0);
        setShowPuzzle(false);
      } else {
        setShowPuzzle(false);
      }
    }
  };

  const prevRoom = () => {
    if (currentRoom > 0) {
      setCurrentRoom(currentRoom - 1);
      setCurrentPuzzle(0);
      setShowPuzzle(false);
    }
  };

  const nextRoom = () => {
    if (currentRoom < rooms.length - 1) {
      setCurrentRoom(currentRoom + 1);
      setCurrentPuzzle(0);
      setShowPuzzle(false);
    }
  };

  const resetGame = () => {
    setCurrentRoom(0);
    setCurrentPuzzle(0);
    setCompletedRooms([]);
    setCompletedPuzzles([]);
    localStorage.removeItem("backroom-progress");
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center bg-black text-white">Cargando...</div>;
  }

  return (
    <main className="relative min-h-screen lg:h-screen w-full overflow-hidden bg-black">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${room.image}')` }}
      />

      <div className="absolute inset-0 bg-black/60" />

      <Link
        href="/components/principal"
        className="absolute left-2 md:left-[3%] top-2 md:top-[4%] z-20 flex items-center gap-1 md:gap-2 rounded-xl md:rounded-2xl bg-[#3b2a1e]/80 px-2 md:px-5 py-2 md:py-3 font-black text-xs md:text-base text-white shadow-xl transition hover:scale-105"
      >
        <ArrowLeft size={16} />
        <span className="hidden md:inline">Volver</span>
      </Link>

      <div className="absolute right-2 md:right-[5%] top-2 md:top-[4%] z-20 flex items-center gap-2 md:gap-3 rounded-xl md:rounded-2xl border-2 border-[#f4c866]/70 bg-[#3b2a1e]/80 px-2 md:px-5 py-2 md:py-3 shadow-xl backdrop-blur-md">
        <Coins className="text-[#f4c866]" size={20} />
        <div>
          <p className="text-[8px] md:text-xs font-black uppercase text-[#f4c866]">Coins</p>
          <p className="text-lg md:text-2xl font-black text-white">{userCoins}</p>
        </div>
      </div>

      <div className="absolute left-1/2 top-[10%] md:top-[15%] z-20 flex -translate-x-1/2 flex-wrap justify-center gap-1 md:gap-4 px-2">
        {rooms.map((r, idx) => (
          <div
            key={r.id}
            className={`flex items-center gap-1 md:gap-2 rounded-full px-2 md:px-4 py-1 md:py-2 font-black text-[10px] md:text-sm ${
              idx === currentRoom
                ? "bg-emerald-500 text-white"
                : completedRooms.includes(r.id)
                ? "bg-yellow-500 text-black"
                : "bg-gray-800 text-gray-400"
            }`}
          >
            {completedRooms.includes(r.id) ? <Unlock size={12} /> : idx > currentRoom ? <Lock size={12} /> : null}
            <span className="hidden md:inline">{r.name}</span>
            <span className="md:hidden">S{idx + 1}</span>
          </div>
        ))}
      </div>

      <div className="absolute left-1/2 top-[20%] md:top-[25%] z-20 w-[85%] md:w-[60%] -translate-x-1/2">
        <div className="rounded-2xl md:rounded-3xl border-2 md:border-4 border-[#f4c866]/50 bg-[#1a1a2e]/90 p-3 md:p-8 text-center shadow-2xl backdrop-blur-md">
          <h2 className="mb-1 md:mb-2 text-xl md:text-3xl font-black text-[#f4c866]">{room.name}</h2>
          <p className="mb-2 md:mb-4 text-xs md:text-lg text-gray-300">{room.description}</p>
          
          <div className="flex justify-center gap-2 md:gap-3">
            {room.puzzles.map((p, idx) => (
              <div
                key={p.id}
                className={`flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-full border-2 font-black text-xs md:text-sm ${
                  completedPuzzles.includes(p.id)
                    ? "border-yellow-400 bg-yellow-400 text-black"
                    : idx === currentPuzzle
                    ? "border-emerald-400 bg-emerald-400 text-white"
                    : "border-gray-600 bg-gray-800 text-gray-400"
                }`}
              >
                {completedPuzzles.includes(p.id) ? "✓" : idx + 1}
              </div>
            ))}
          </div>

          {!showPuzzle && (
            <button
              onClick={() => setShowPuzzle(true)}
              className="mt-3 md:mt-6 rounded-xl border-2 border-[#37e0c9] bg-gradient-to-b from-[#37e0c9] to-[#0ea98e] px-4 md:px-8 py-2 md:py-3 text-sm md:text-xl font-black text-white shadow-xl transition hover:scale-105"
            >
              Resolver
            </button>
          )}
        </div>
      </div>

      {showPuzzle && puzzle && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2">
          <div className="relative w-full max-w-md rounded-2xl md:rounded-3xl border-2 md:border-4 border-[#f4c866] bg-[#2a1a0e] p-4 md:p-8 shadow-2xl">
            <button onClick={() => setShowPuzzle(false)} className="absolute right-2 md:right-4 top-2 md:top-4 text-gray-400 hover:text-white">
              <X size={20} />
            </button>

            <div className="mb-3 md:mb-6 text-center">
              <p className="mb-1 md:mb-2 text-xs md:text-sm font-bold text-[#37e0c9]">ACERTIJO {currentPuzzle + 1}</p>
              <p className="text-sm md:text-xl font-black text-white">{puzzle.question}</p>
              <p className="mt-1 md:mt-2 text-xs md:text-sm text-[#f4c866]">Recompensa: {puzzle.coinsReward} coins</p>
            </div>

            <div className="flex flex-col gap-2 md:gap-4">
              <input
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
                placeholder="Tu respuesta..."
                className="w-full rounded-xl border-2 border-[#f4c866]/50 bg-[#1a1a2e] px-3 md:px-5 py-2 md:py-4 text-center text-sm md:text-lg font-black text-white placeholder-gray-500 focus:border-[#37e0c9] focus:outline-none"
              />

              <button
                onClick={checkAnswer}
                className="w-full rounded-xl border-2 border-[#f4c866] bg-gradient-to-b from-[#37e0c9] to-[#0ea98e] py-2 md:py-4 text-sm md:text-xl font-black text-white shadow-xl transition hover:scale-[1.02]"
              >
                VERIFICAR
              </button>
            </div>

            {feedback && (
              <div className={`mt-2 md:mt-4 rounded-xl p-2 md:p-4 text-center font-black text-xs md:text-base ${feedback.type === "success" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                {feedback.message}
              </div>
            )}
          </div>
        </div>
      )}

      <button onClick={prevRoom} disabled={currentRoom === 0} className={`absolute left-2 md:left-[5%] top-[50%] z-20 flex h-10 md:h-16 w-10 md:w-16 items-center justify-center rounded-xl md:rounded-2xl shadow-xl transition ${currentRoom === 0 ? "cursor-not-allowed bg-gray-800/50 text-gray-600" : "bg-[#3b2a1e]/80 text-white hover:scale-110"}`}>
        <ArrowLeft size={20} />
      </button>

      <button onClick={nextRoom} disabled={currentRoom === rooms.length - 1} className={`absolute right-2 md:right-[5%] top-[50%] z-20 flex h-10 md:h-16 w-10 md:w-16 items-center justify-center rounded-xl md:rounded-2xl shadow-xl transition ${currentRoom === rooms.length - 1 ? "cursor-not-allowed bg-gray-800/50 text-gray-600" : "bg-[#3b2a1e]/80 text-white hover:scale-110"}`}>
        <ArrowRight size={20} />
      </button>

      {completedRooms.length === rooms.length && !showPuzzle && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/90 p-4">
          <div className="text-center">
            <h2 className="mb-2 md:mb-4 text-3xl md:text-5xl font-black text-[#f4c866]">¡COMPLETADO!</h2>
            <p className="mb-1 md:mb-2 text-lg md:text-2xl text-white">Has escapado del Backroom</p>
            <p className="text-sm md:text-xl text-[#37e0c9]">Total: 350 coins</p>
            <button onClick={resetGame} className="mt-4 md:mt-8 rounded-xl border-2 border-[#f4c866] bg-gradient-to-b from-[#37e0c9] to-[#0ea98e] px-4 md:px-8 py-2 md:py-3 text-sm md:text-xl font-black text-white">
              JUGAR DE NUEVO
            </button>
          </div>
        </div>
      )}
    </main>
  );
}