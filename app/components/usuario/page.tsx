"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserCircle2,
  Shield,
  Zap,
  Trophy,
  Coins,
  Gem,
  Menu,
  Settings,
  HelpCircle,
  LogOut,
  X,
  Award,
  Star,
  Sparkles,
  CalendarDays,
  Clock,
  Medal,
} from "lucide-react";
import { useUser } from "@/app/context/UserContext";
import TokenComparison from "@/app/components/solana/TokenComparison";

const recentActivity = [
  { action: "Completaste la tarea", detail: "Explorar una isla nueva", reward: "+10 monedas", date: "Hoy" },
  { action: "Subiste al nivel", detail: "Nivel 1", reward: "", date: "Ayer" },
  { action: "Canjeaste", detail: "50 monedas por 5 tokens", reward: "", date: "Hace 3 días" },
];

export default function PerfilPage() {
  const { user, isLoading, refreshUser } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuSection, setMenuSection] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      refreshUser();
    }
  }, [user, isLoading]);

  return (
    <main className="relative min-h-screen overflow-x-hidden lg:h-screen lg:overflow-hidden">
      {/* Fondo selva */}
      <img
        src="/principal2-bg.png"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center"
        style={{ filter: "saturate(1.35) contrast(1.15) brightness(1.05)" }}
      />

      {/* Overlay suave */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/3 via-transparent to-black/6" />

      <div className="pointer-events-none absolute left-1/4 top-[20%] h-[500px] w-[500px] rounded-full bg-[#37e0c9]/10 blur-[160px]" />
      <div className="pointer-events-none absolute right-1/4 bottom-[30%] h-[400px] w-[400px] rounded-full bg-[#f4b83f]/8 blur-[140px]" />
      <div className="pointer-events-none absolute left-1/3 bottom-[10%] h-[300px] w-[300px] rounded-full bg-[#5de4d6]/8 blur-[120px]" />

      <div className="mx-auto max-w-6xl px-4 py-4 md:px-6 md:py-5">
        {/* TOPBAR */}
        <header className="relative z-50 mb-5 flex items-center justify-between rounded-[22px] border-2 border-[#5de4d6]/75 bg-[#fff7e6]/70 px-4 py-3 shadow-[0_2px_12px_rgba(0,0,0,0.06),0_8px_32px_rgba(0,0,0,0.12),0_24px_60px_rgba(0,0,0,0.05),0_0_40px_rgba(55,224,201,0.04)] backdrop-blur-lg" style={{ height: "68px" }}>
          <div className="flex items-center gap-3">
            <Link
              href="/components/principal"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-[#6b6258] bg-[#4d443c] text-[#fff7e6] shadow-inner transition hover:bg-[#5a5048] active:scale-90"
            >
              <ArrowLeft size={16} />
            </Link>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#6b4f2e] bg-gradient-to-b from-[#37e0c9] to-[#0ea98e] shadow-[inset_0_2px_0_rgba(255,255,255,0.3),0_4px_8px_rgba(74,53,32,0.35),0_8px_16px_rgba(74,53,32,0.12)]">
              <Shield className="text-white drop-shadow" size={18} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-[#6b4f2e] drop-shadow">Nv. {user?.level || "1"}</p>
                <Zap size={12} className="text-[#f4b83f]" />
                <span className="text-[10px] font-bold text-[#4d443c]">{user?.coins || "0"}/100 XP</span>
              </div>
              <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-[#b7ad9d] shadow-[inset_0_1px_3px_rgba(0,0,0,0.15)]">
                <div className="h-full w-0 rounded-full bg-gradient-to-r from-[#37e0c9] to-[#0ea98e] shadow-[0_0_8px_rgba(55,224,201,0.35),0_0_16px_rgba(55,224,201,0.15)]" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="group relative">
              <div className="flex items-center gap-1 rounded-lg border-2 border-[#6b4f2e]/40 bg-[#4d443c] px-2.5 py-1.5 shadow-inner transition-all duration-300 ease-out hover:scale-[1.05] hover:brightness-110 hover:shadow-[inset_0_2px_0_rgba(255,255,255,0.08),0_0_12px_rgba(244,184,63,0.2)]">
                <Coins className="text-[#f4b83f] drop-shadow" size={14} />
                <span className="text-xs font-bold text-[#fff7e6] drop-shadow">{user?.coins || "0"}</span>
              </div>
              <div className="pointer-events-none absolute -bottom-2 left-1/2 z-[100] w-48 -translate-x-1/2 translate-y-full rounded-lg border-2 border-[#f4b83f]/40 bg-[#4d443c] px-2.5 py-1.5 text-center text-[10px] font-medium text-[#fff7e6] shadow-lg opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-full">
                Gana monedas completando tareas de diferentes dificultades. ¡Cámbialas por tokens en la tienda para obtener recompensas exclusivas!
              </div>
            </div>
            <div className="group relative">
              <div className="flex items-center gap-1 rounded-lg border-2 border-[#6b4f2e]/40 bg-[#4d443c] px-2.5 py-1.5 shadow-inner transition-all duration-300 ease-out hover:scale-[1.05] hover:brightness-110 hover:shadow-[inset_0_2px_0_rgba(255,255,255,0.08),0_0_12px_rgba(55,224,201,0.2)]">
                <Gem className="text-[#37e0c9] drop-shadow" size={14} />
                <span className="text-xs font-bold text-[#fff7e6] drop-shadow">{user?.token || "0"}</span>
              </div>
              <div className="pointer-events-none absolute -bottom-2 left-1/2 z-[100] w-48 -translate-x-1/2 translate-y-full rounded-lg border-2 border-[#37e0c9]/40 bg-[#4d443c] px-2.5 py-1.5 text-center text-[10px] font-medium text-[#fff7e6] shadow-lg opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-full">
                Los tokens son recompensas especiales que consigues al canjear tus monedas en la tienda. ¡Úsalos para desbloquear contenido único!
              </div>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => { setMenuOpen(!menuOpen); setMenuSection(null); }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-[#6b6258] bg-[#4d443c] shadow-inner transition hover:bg-[#5a5048] active:scale-90"
              >
                <Menu className="text-[#fff7e6] drop-shadow" size={16} />
              </button>
              {menuOpen && (
                <>
                  <MenuDropdown setMenuSection={setMenuSection} setMenuOpen={setMenuOpen} />
                  {menuSection && <MenuSubPanel menuSection={menuSection} setMenuSection={setMenuSection} setMenuOpen={setMenuOpen} />}
                </>
              )}
            </div>
          </div>
        </header>

        {/* CONTENIDO */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr] lg:gap-6 xl:gap-8">
          {/* LEFT — Perfil */}
          <aside>
            <section className="group relative w-full rounded-2xl border-2 border-[#5de4d6]/75 bg-[#fff7e6]/65 px-5 py-8 shadow-[0_2px_12px_rgba(0,0,0,0.08),0_8px_36px_rgba(0,0,0,0.18),0_24px_60px_rgba(0,0,0,0.06),0_0_40px_rgba(55,224,201,0.06),inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-lg transition-all duration-500 ease-out hover:shadow-[0_2px_16px_rgba(0,0,0,0.1),0_8px_48px_rgba(0,0,0,0.22),0_32px_80px_rgba(0,0,0,0.08),0_0_50px_rgba(55,224,201,0.12),inset_0_1px_0_rgba(255,255,255,0.5)] hover:brightness-[1.015] hover:scale-[1.02]">
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/20 via-white/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-[#37e0c9]/5 via-transparent to-transparent" />
              <div className="pointer-events-none absolute left-[15%] right-[15%] top-0 h-[1px] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
              <div className="pointer-events-none absolute bottom-0 left-[20%] right-[20%] h-[1px] bg-gradient-to-r from-transparent via-[#37e0c9]/20 to-transparent" />
              <div className="pointer-events-none absolute left-[30%] top-1 h-[3px] w-[4px] rounded-full bg-white/50 blur-[1px]" />
              <div className="pointer-events-none absolute right-[25%] top-1 h-[2px] w-[3px] rounded-full bg-[#37e0c9]/40 blur-[1px]" />

              <div className="flex flex-col items-center text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#f4b83f]/70 bg-gradient-to-b from-[#5aeee0] via-[#37e0c9] to-[#0ea98e] shadow-[0_0_20px_rgba(55,224,201,0.35),0_0_60px_rgba(55,224,201,0.25),0_0_100px_rgba(55,224,201,0.12)] transition-all duration-500 ease-out group-hover:shadow-[0_0_24px_rgba(55,224,201,0.45),0_0_70px_rgba(55,224,201,0.35),0_0_120px_rgba(55,224,201,0.18),0_0_0_2px_rgba(244,184,63,0.15)]">
                  <UserCircle2 className="text-white drop-shadow" size={48} />
                </div>
                <h1 className="mt-4 text-2xl font-black text-[#201c18] drop-shadow-sm">{user?.user || "Jugador"}</h1>
                <hr className="mx-auto mt-2 w-16 border-t border-[#f4b83f]/30" />
                <p className="mt-2 text-sm font-medium text-[#4d443c]">{user?.carrera || "---"}</p>

                <div className="mt-5 flex items-center gap-2 rounded-xl border-2 border-[#6b4f2e]/40 bg-[#4d443c] px-4 py-2 shadow-[inset_0_2px_0_rgba(255,255,255,0.08),0_4px_12px_rgba(58,46,34,0.3)]">
                  <Shield className="text-[#37e0c9]" size={18} />
                  <span className="text-sm font-black text-[#fff7e6]">Nv. {user?.level || "1"}</span>
                  <Zap size={14} className="text-[#f4b83f]" />
                  <span className="text-xs font-bold text-[#b7ad9d]">{user?.coins || "0"}/100 XP</span>
                </div>

                <div className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#f4b83f]/60 bg-gradient-to-b from-[#f4b83f]/15 to-[#d4a44a]/10 bg-[#4d443c] px-4 py-2.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(58,46,34,0.3),0_8px_24px_rgba(58,46,34,0.12),0_0_16px_rgba(244,184,63,0.08)] transition-all duration-300 ease-out hover:scale-[1.04] hover:brightness-110 hover:shadow-[inset_0_2px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(58,46,34,0.35),0_8px_24px_rgba(58,46,34,0.15),0_0_32px_rgba(244,184,63,0.3),0_0_60px_rgba(244,184,63,0.08)]">
                  <Trophy className="text-[#f4b83f] drop-shadow-[0_0_8px_rgba(244,184,63,0.3)]" size={18} />
                  <div>
                    <p className="text-[10px] font-black tracking-wider text-[#d4a44a] drop-shadow">PUNTOS</p>
                    <p className="text-sm font-black text-[#fff7e6] drop-shadow">{user?.coins || "0"}</p>
                  </div>
                </div>
              </div>
            </section>
          </aside>

          {/* RIGHT — Stats y actividad */}
          <div className="flex flex-col gap-5">
            {/* Stats grid */}
            <section className="group relative w-full rounded-2xl border-2 border-[#5de4d6]/55 bg-[#fff7e6]/65 px-5 py-6 shadow-[0_2px_12px_rgba(0,0,0,0.06),0_8px_28px_rgba(0,0,0,0.1),0_20px_56px_rgba(0,0,0,0.05),0_0_24px_rgba(55,224,201,0.03)] backdrop-blur-lg transition-all duration-500 ease-out hover:shadow-[0_2px_16px_rgba(0,0,0,0.08),0_8px_36px_rgba(0,0,0,0.14),0_24px_64px_rgba(0,0,0,0.06),0_0_60px_rgba(55,224,201,0.12)] hover:brightness-[1.015] hover:scale-[1.02]">
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/20 via-white/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-[#37e0c9]/5 via-transparent to-transparent" />
              <div className="pointer-events-none absolute left-[15%] right-[15%] top-0 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
              <div className="pointer-events-none absolute bottom-0 left-[20%] right-[20%] h-[1px] bg-gradient-to-r from-transparent via-[#37e0c9]/15 to-transparent" />

              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-[#6b4f2e]/40 bg-gradient-to-b from-[#37e0c9] to-[#0ea98e] shadow-[inset_0_2px_0_rgba(255,255,255,0.3),0_3px_8px_rgba(74,53,32,0.3),0_6px_16px_rgba(74,53,32,0.1)]">
                  <Award className="text-white drop-shadow" size={14} />
                </div>
                <p className="text-xs font-black text-[#6b4f2e] drop-shadow">ESTADÍSTICAS</p>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className="flex items-center gap-3 rounded-xl border-2 border-[#f4b83f]/30 bg-white/60 px-3 py-3 transition hover:border-[#f4b83f]/60 hover:shadow-[0_0_12px_rgba(244,184,63,0.08)]">
                  <Coins className="shrink-0 text-[#f4b83f]" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-[#6b6258]">MONEDAS</p>
                    <p className="text-lg font-black text-[#201c18]">{user?.coins || "0"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border-2 border-[#37e0c9]/30 bg-white/60 px-3 py-3 transition hover:border-[#37e0c9]/60 hover:shadow-[0_0_12px_rgba(55,224,201,0.08)]">
                  <Gem className="shrink-0 text-[#37e0c9]" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-[#6b6258]">TOKENS</p>
                    <p className="text-lg font-black text-[#201c18]">{user?.token || "0"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border-2 border-[#f4b83f]/30 bg-white/60 px-3 py-3 transition hover:border-[#f4b83f]/60 hover:shadow-[0_0_12px_rgba(244,184,63,0.08)]">
                  <Trophy className="shrink-0 text-[#f4b83f]" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-[#6b6258]">NIVEL</p>
                    <p className="text-lg font-black text-[#201c18]">{user?.level || "1"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border-2 border-[#5de4d6]/30 bg-white/60 px-3 py-3 transition hover:border-[#5de4d6]/60 hover:shadow-[0_0_12px_rgba(93,228,214,0.08)]">
                  <Medal className="shrink-0 text-[#37e0c9]" size={20} />
                  <div>
                    <p className="text-[10px] font-bold text-[#6b6258]">CARRERA</p>
                    <p className="text-lg font-black text-[#201c18]">{user?.carrera || "---"}</p>
                  </div>
                </div>
              </div>

              <TokenComparison className="mt-4" />
            </section>

            {/* Actividad reciente */}
            <section className="group relative w-full rounded-2xl border-2 border-[#5de4d6]/45 bg-[#fff7e6]/60 px-5 py-6 shadow-[0_2px_10px_rgba(0,0,0,0.05),0_8px_28px_rgba(0,0,0,0.08),0_20px_56px_rgba(0,0,0,0.04)] backdrop-blur-lg transition-all duration-500 ease-out hover:shadow-[0_2px_14px_rgba(0,0,0,0.07),0_8px_36px_rgba(0,0,0,0.12),0_24px_64px_rgba(0,0,0,0.05),0_0_50px_rgba(55,224,201,0.1)] hover:brightness-[1.015] hover:scale-[1.02]">
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/20 via-white/5 to-transparent" />
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-[#37e0c9]/5 via-transparent to-transparent" />
              <div className="pointer-events-none absolute left-[15%] right-[15%] top-0 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
              <div className="pointer-events-none absolute bottom-0 left-[20%] right-[20%] h-[1px] bg-gradient-to-r from-transparent via-[#37e0c9]/15 to-transparent" />

              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-[#6b4f2e]/40 bg-gradient-to-b from-[#37e0c9] to-[#0ea98e] shadow-[inset_0_2px_0_rgba(255,255,255,0.3),0_3px_8px_rgba(74,53,32,0.3),0_6px_16px_rgba(74,53,32,0.1)]">
                  <Clock className="text-white drop-shadow" size={14} />
                </div>
                <p className="text-xs font-black text-[#6b4f2e] drop-shadow">ACTIVIDAD RECIENTE</p>
              </div>

              <div className="space-y-2">
                {recentActivity.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border-2 border-[#5de4d6]/25 bg-white/70 px-4 py-3 shadow-sm transition hover:border-[#37e0c9]/40 hover:shadow-[0_0_12px_rgba(55,224,201,0.06)]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-[#37e0c9]/20 to-[#0ea98e]/10">
                        <CalendarDays size={14} className="text-[#0ea98e]" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-[#302a26]">
                          {item.action} <span className="font-medium text-[#0ea98e]">{item.detail}</span>
                        </p>
                        {item.reward && (
                          <p className="text-[11px] font-semibold text-[#f4b83f]">{item.reward}</p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 text-[10px] font-medium text-[#6b6258]">{item.date}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="mt-5 flex items-center justify-evenly rounded-[22px] border-2 border-[#5de4d6]/65 bg-[#fff7e6]/70 px-2 py-2 shadow-[0_-2px_12px_rgba(0,0,0,0.05),0_-8px_28px_rgba(0,0,0,0.08),0_-20px_56px_rgba(0,0,0,0.04)] backdrop-blur-lg" style={{ height: "68px" }}>
          {[
            { icon: (p: any) => <ArrowLeft size={18} />, label: "Volver", href: "/principal" },
            { icon: (p: any) => <Award size={18} />, label: "Logros" },
            { icon: (p: any) => <UserCircle2 size={18} />, label: "Perfil", active: true },
            { icon: (p: any) => <Settings size={18} />, label: "Ajustes" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                href={item.href || "#"}
                key={item.label}
                type="button"
                className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 transition hover:bg-[#b7ad9d]/30 md:flex-row md:gap-2 md:px-6 md:py-1.5 ${
                  item.active ? "text-[#0ea98e]" : "text-[#6b6258]"
                }`}
              >
                <Icon size={18} className={item.active ? "drop-shadow-[0_0_8px_rgba(14,169,142,0.3)]" : ""} />
                <span className={`text-[9px] font-bold ${item.active ? "drop-shadow" : ""}`}>{item.label}</span>
              </Link>
            );
          })}
        </footer>
      </div>
    </main>
  );
}

function MenuDropdown({
  setMenuSection,
}: {
  setMenuSection: (s: string) => void;
  setMenuOpen?: (o: boolean) => void;
}) {
  return (
    <div className="absolute right-0 top-full z-[100] mt-2 w-52 overflow-hidden rounded-xl border-2 border-[#5de4d6]/50 bg-[#fff7e6] shadow-[0_8px_32px_rgba(0,0,0,0.15),0_2px_12px_rgba(0,0,0,0.1)]">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent" />
      <button
        onClick={() => setMenuSection("settings")}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm font-bold text-[#4d443c] transition-all hover:bg-[#37e0c9]/10 hover:pl-5"
      >
        <Settings className="text-[#6b6258]" size={16} />
        Configuración
      </button>
      <hr className="border-[#5de4d6]/20" />
      <button
        onClick={() => setMenuSection("help")}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm font-bold text-[#4d443c] transition-all hover:bg-[#37e0c9]/10 hover:pl-5"
      >
        <HelpCircle className="text-[#6b6258]" size={16} />
        Ayuda
      </button>
      <hr className="border-[#5de4d6]/20" />
      <button
        onClick={() => setMenuSection("logout")}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm font-bold text-[#b53b43] transition-all hover:bg-red-50 hover:pl-5"
      >
        <LogOut className="text-[#b53b43]" size={16} />
        Cerrar sesión
      </button>
    </div>
  );
}

function MenuSubPanel({
  menuSection,
  setMenuSection,
  setMenuOpen,
}: {
  menuSection: string;
  setMenuSection: (s: string | null) => void;
  setMenuOpen: (o: boolean) => void;
}) {
  if (menuSection === "settings") {
    return (
      <div className="absolute right-0 top-full z-[100] mt-2 w-64 overflow-hidden rounded-xl border-2 border-[#5de4d6]/50 bg-[#fff7e6] shadow-[0_8px_32px_rgba(0,0,0,0.15),0_2px_12px_rgba(0,0,0,0.1)]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent" />
        <div className="flex items-center gap-2 border-b border-[#5de4d6]/20 px-4 py-3">
          <button
            onClick={() => setMenuSection(null)}
            className="flex cursor-pointer items-center gap-1 text-xs font-bold text-[#37e0c9] transition hover:brightness-110"
          >
            <X size={14} />
            Volver
          </button>
          <span className="text-sm font-black text-[#6b4f2e]">CONFIGURACIÓN</span>
        </div>
        <div className="space-y-3 px-4 py-3 text-xs text-[#4d443c]">
          <div className="flex items-center justify-between rounded-lg bg-white/60 px-3 py-2">
            <span className="font-medium">Idioma</span>
            <span className="font-bold text-[#0ea98e]">Español</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white/60 px-3 py-2">
            <span className="font-medium">Notificaciones</span>
            <span className="font-bold text-[#0ea98e]">Activadas</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white/60 px-3 py-2">
            <span className="font-medium">Privacidad</span>
            <span className="font-bold text-[#0ea98e]">Estándar</span>
          </div>
        </div>
      </div>
    );
  }

  if (menuSection === "help") {
    return (
      <div className="absolute right-0 top-full z-[100] mt-2 w-64 overflow-hidden rounded-xl border-2 border-[#5de4d6]/50 bg-[#fff7e6] shadow-[0_8px_32px_rgba(0,0,0,0.15),0_2px_12px_rgba(0,0,0,0.1)]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent" />
        <div className="flex items-center gap-2 border-b border-[#5de4d6]/20 px-4 py-3">
          <button
            onClick={() => setMenuSection(null)}
            className="flex cursor-pointer items-center gap-1 text-xs font-bold text-[#37e0c9] transition hover:brightness-110"
          >
            <X size={14} />
            Volver
          </button>
          <span className="text-sm font-black text-[#6b4f2e]">AYUDA</span>
        </div>
        <div className="space-y-3 px-4 py-3 text-xs text-[#4d443c]">
          <div className="flex cursor-pointer items-center gap-2 rounded-lg bg-white/60 px-3 py-2 font-medium transition hover:bg-[#37e0c9]/10">
            <HelpCircle size={14} className="text-[#6b6258]" />
            Preguntas frecuentes
          </div>
          <div className="flex cursor-pointer items-center gap-2 rounded-lg bg-white/60 px-3 py-2 font-medium transition hover:bg-[#37e0c9]/10">
            <HelpCircle size={14} className="text-[#6b6258]" />
            Contactar soporte
          </div>
          <div className="flex cursor-pointer items-center gap-2 rounded-lg bg-white/60 px-3 py-2 font-medium transition hover:bg-[#37e0c9]/10">
            <HelpCircle size={14} className="text-[#6b6258]" />
            Tutorial de uso
          </div>
        </div>
      </div>
    );
  }

  if (menuSection === "logout") {
    return (
      <div className="absolute right-0 top-full z-[100] mt-2 w-56 overflow-hidden rounded-xl border-2 border-[#b53b43]/40 bg-[#fff7e6] shadow-[0_8px_32px_rgba(0,0,0,0.15),0_2px_12px_rgba(0,0,0,0.1)]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent" />
        <div className="px-4 py-4 text-center">
          <LogOut size={24} className="mx-auto mb-2 text-[#b53b43]" />
          <p className="text-sm font-bold text-[#4d443c]">¿Cerrar sesión?</p>
          <p className="mt-1 text-xs text-[#6b6258]">¿Estás seguro de que quieres salir?</p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => { setMenuOpen(false); setMenuSection(null); }}
              className="flex-1 cursor-pointer rounded-lg border-2 border-[#b53b43] bg-[#b53b43] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110 active:scale-95"
            >
              Sí, salir
            </button>
            <button
              onClick={() => { setMenuSection(null); }}
              className="flex-1 cursor-pointer rounded-lg border-2 border-[#6b6258] bg-white px-4 py-2 text-xs font-bold text-[#4d443c] transition hover:bg-gray-100 active:scale-95"
            >
              No
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}