"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Trophy,
  Home,
  Store,
  User,
  Menu,
  Coins,
} from "lucide-react";
import { useUser } from "@/app/context/UserContext";

const islands = [
  {
    id: 1,
    slug: "deportes",
    name: "Isla de Deportes",
    image: "/islands/isla2-deporte.png",
    tasksDone: 0,
    competitions: 0,
  },
  {
    id: 2,
    slug: "medicina",
    name: "Isla de Medica",
    image: "/islands/isla-medica.png",
    tasksDone: 0,
    competitions: 0,
  },
  {
    id: 3,
    slug: "ingenieria",
    name: "Isla de Ingeniería",
    image: "/islands/isla-ingenieria.png",
    tasksDone: 0,
    competitions: 0,
  },
  {
    id: 4,
    slug: "sociales",
    name: "Isla de Sociales",
    image: "/islands/isla-sociales.png",
    tasksDone: 0,
    competitions: 0,
  },
];

export default function MundoPage() {
  const { user, isLoading, refreshUser } = useUser();
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIsland = islands[activeIndex];

  useEffect(() => {
    if (!isLoading && user) {
      refreshUser();
    }
  }, [user, isLoading]);

  const nextIsland = () => {
    setActiveIndex((prev) => (prev + 1) % islands.length);
  };

  const prevIsland = () => {
    setActiveIndex((prev) => (prev - 1 + islands.length) % islands.length);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") nextIsland();
      if (event.key === "ArrowLeft") prevIsland();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <main className="relative min-h-screen lg:h-screen overflow-hidden bg-[#07372f] text-white">
      <div className="absolute inset-0 bg-[url('/principal-bg.png')] bg-cover bg-center" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#06231f]/30 via-[#0b6f62]/25 to-[#021917]/80" />

      <div className="absolute left-5 md:left-20 top-20 md:top-40 h-48 md:h-72 w-48 md:w-72 rounded-full bg-emerald-300/20 blur-3xl" />
      <div className="absolute right-5 md:right-36 bottom-20 md:bottom-32 h-48 md:h-80 w-48 md:w-80 rounded-full bg-cyan-300/20 blur-3xl" />

      <header className="relative z-30 mx-2 md:mx-auto mt-2 md:mt-4 flex flex-col md:flex-row w-[96%] md:w-[92%] items-center justify-between gap-2 md:gap-4 rounded-2xl md:rounded-3xl border-2 border-[#34d6c3] bg-[#dfe7d3]/85 px-3 md:px-7 py-2 md:py-4 text-[#5d5348] shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-2 md:gap-4">
          <div className="grid h-10 md:h-14 w-10 md:w-14 place-items-center rounded-xl border border-[#f4b83f] bg-[#1fc7ad] text-white shadow-lg">
            🛡️
          </div>

          <div className="hidden md:block">
            <div className="flex items-center gap-2 text-sm font-black">
              <span>NV. {user?.level || "1"}</span>
              <span className="text-yellow-500">⚡</span>
              <span>{user?.coins || "0"}/100 XP</span>
            </div>
            <div className="mt-2 h-2 w-40 rounded-full bg-[#9b9484]">
              <div className="h-full w-0 rounded-full bg-[#26d3bd]" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex items-center gap-1 md:gap-2 rounded-xl bg-[#5b4a3d] px-2 md:px-5 py-2 md:py-3 font-black text-white shadow-lg">
            <Coins size={20} className="text-yellow-300" />
            <span className="text-sm md:text-base">{user?.coins || "0"}</span>
          </div>

          <div className="flex items-center gap-1 md:gap-5 rounded-xl bg-[#5b4a3d] px-2 md:px-5 py-2 md:py-3 font-black text-white shadow-lg">
            <img src="/tokenn.png" alt="Token" className="h-[20px] md:h-[30px] w-[20px] md:w-[30px] object-contain" />
            <span className="text-sm md:text-base">{user?.token || "0"}</span>
          </div>

          <button className="grid h-10 md:h-12 w-10 md:w-12 place-items-center rounded-xl bg-[#5b4a3d] text-white shadow-lg transition hover:scale-105">
            <Menu size={20} />
          </button>
        </div>
      </header>

      <section className="relative z-20 mt-2 md:mt-3 text-center px-2">
        <h1 className="text-xl md:text-3xl font-black uppercase tracking-[0.2em] md:tracking-[0.45em] text-[#ffd84a] drop-shadow-lg">
          Mundo de las Islas
        </h1>
        <p className="mt-1 md:mt-2 text-sm md:text-lg font-bold text-emerald-50">
          Explora, aprende y conquista
        </p>
      </section>

      <section className="relative z-20 mx-auto mt-2 md:mt-4 grid w-[96%] md:w-[92%] grid-cols-1 lg:grid-cols-[1fr_390px] items-center gap-4 md:gap-8">
        <div className="relative flex h-[350px] md:h-[500px] items-center justify-center overflow-hidden rounded-[1.5rem] md:rounded-[2rem] px-4 md:px-24">
          <button
            onClick={prevIsland}
            className="absolute left-1 md:left-2 z-30 grid h-12 md:h-20 w-12 md:w-20 place-items-center rounded-full border-2 border-[#35e7d1] bg-[#0b8f7d]/80 text-white shadow-xl backdrop-blur-md transition hover:scale-110 hover:brightness-125"
          >
            <ChevronLeft size={24} />
          </button>

          <button
            onClick={nextIsland}
            className="absolute right-1 md:right-2 z-30 grid h-12 md:h-20 w-12 md:w-20 place-items-center rounded-full border-2 border-[#35e7d1] bg-[#0b8f7d]/80 text-white shadow-xl backdrop-blur-md transition hover:scale-110 hover:brightness-125"
          >
            <ChevronRight size={24} />
          </button>

          <motion.div
            className="relative h-[320px] md:h-[460px] w-full cursor-grab active:cursor-grabbing"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80) nextIsland();
              if (info.offset.x > 80) prevIsland();
            }}
          >
            {islands.map((island, index) => {
              const total = islands.length;
              let offset = index - activeIndex;

              if (offset > total / 2) offset -= total;
              if (offset < -total / 2) offset += total;

              const isActive = offset === 0;
              const isVisible = Math.abs(offset) <= 1;

              return (
                <motion.div
                  key={island.id}
                  animate={{
                    x: `${offset * 62}%`,

                    opacity: isVisible ? (isActive ? 1 : 0.45) : 0,
                    zIndex: isActive ? 20 : 5,
                    filter: isActive ? "blur(0px)" : "blur(1px)",
                  }}
                  transition={{ type: "spring", stiffness: 130, damping: 20 }}
                  className="absolute left-1/2 top-1/2 flex w-[280px] md:w-[520px] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                >
                  <button
                    onClick={() => {
                      if (isActive) {
                        window.location.href = `/components/tareas/${island.slug}`;
                      } else {
                        setActiveIndex(index);
                      }
                    }}
                    className="group relative"
                  >
                    {isActive && (
                      <div className="absolute inset-0 scale-125 rounded-full bg-yellow-300/25 blur-3xl" />
                    )}

                    <motion.div
                      animate={{ y: [0, -12, 0] }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="relative h-[250px] md:h-[470px] w-[250px] md:w-[470px]"
                    >
                      <Image
                        src={island.image}
                        alt={island.name}
                        fill
                        className="object-contain drop-shadow-2xl transition group-hover:brightness-125"
                        priority={isActive}
                      />
                    </motion.div>
                  </button>

                  <div
                    className={`-mt-6 md:-mt-10 rounded-xl md:rounded-2xl border px-4 md:px-8 py-2 md:py-3 text-center shadow-xl backdrop-blur-md ${isActive
                        ? "border-yellow-300 bg-[#2f2b22]/90 text-white"
                        : "border-[#26d3bd] bg-[#173c36]/50 text-white/70"
                      }`}
                  >
                    <p className="text-xs md:text-sm font-bold">Isla de</p>
                    <h2 className="text-base md:text-xl font-black">
                      {island.name.replace("Isla de ", "")}
                    </h2>
                  </div>

                  {isActive && (
                    <div className="mt-2 md:mt-3 h-4 md:h-5 w-4 md:w-5 rotate-45 bg-yellow-300 shadow-[0_0_25px_rgba(253,224,71,0.8)]" />
                  )}
                </motion.div>
              );
            })}
          </motion.div>



        </div>

        <aside className="rounded-[1.5rem] md:rounded-[2rem] border border-[#35e7d1]/40 bg-[#0d3f35]/80 p-4 md:p-7 shadow-2xl backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.4em] text-yellow-300">
            Isla seleccionada
          </p>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedIsland.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="mt-3 md:mt-5 text-2xl md:text-4xl font-black text-white drop-shadow">
                {selectedIsland.name}
              </h2>

              <div className="mt-4 md:mt-8 space-y-3 md:space-y-5">
                <InfoCard
                  icon={<CheckCircle2 className="text-emerald-300" size={24} />}
                  label="Tareas realizadas"
                  value={`${selectedIsland.tasksDone}`}
                />

                <InfoCard
                  icon={<Trophy className="text-yellow-300" size={24} />}
                  label="Competencias"
                  value={`${selectedIsland.competitions}`}
                />
              </div>

              <p className="mt-4 md:mt-7 text-center text-xs md:text-sm font-bold text-cyan-100">
                Haz clic en la isla para ver sus tareas.
              </p>
            </motion.div>
          </AnimatePresence>
        </aside>
      </section>

      <nav className="relative z-30 mx-2 md:mx-auto mt-4 md:mt-6 mb-2 md:mb-4 flex w-[96%] md:w-[92%] items-center justify-around rounded-2xl md:rounded-3xl border-2 border-[#34d6c3] bg-[#dfe7d3]/85 px-2 md:px-6 py-2 md:py-5 text-[#5d5348] shadow-2xl backdrop-blur-md">
        <Link
          href="/components/principal"
          className="flex items-center gap-1 md:gap-2 font-black text-[#0db7a0] text-xs md:text-base"
        >
          <Home size={16} />
          <span className="hidden md:inline">Inicio</span>
        </Link>

        <Link href="/components/tienda" className="flex items-center gap-1 md:gap-2 font-black opacity-80 text-xs md:text-base">
          <Store size={16} />
          <span className="hidden md:inline">Tienda</span>
        </Link>

        <Link href="/components/usuario" className="flex items-center gap-1 md:gap-2 font-black opacity-80 text-xs md:text-base">
          <User size={16} />
          <span className="hidden md:inline">Perfil</span>
        </Link>

        <Link href="/components/ranking" className="flex items-center gap-1 md:gap-2 font-black opacity-80 text-xs md:text-base">
          <Trophy size={16} />
          <span className="hidden md:inline">Ranking</span>
        </Link>
      </nav>
    </main>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-[#4e473c]/90 p-5 shadow-xl">
      <div className="flex items-center gap-4">
        {icon}
        <div>
          <p className="text-base font-black text-white/70">{label}</p>
          <p className="text-3xl font-black text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}