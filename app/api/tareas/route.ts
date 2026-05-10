import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

const MOCK_TAREAS = [
  { id: "tarea-1", title: "Completar quiz de matemáticas", description: "Resuelve 5 ejercicios de álgebra", coins: 50, type: "tarea", island: "ingenieria" },
  { id: "tarea-2", title: "Ver vídeo de biología", description: "Completa el vídeo sobre células", coins: 30, type: "tarea", island: "medicina" },
  { id: "tarea-3", title: "Participar en debate", description: "Únete al debate de historia", coins: 75, type: "tarea", island: "sociales" },
  { id: "tarea-4", title: "Partido de fútbol", description: "Jugando un partido con tu equipo", coins: 100, type: "tarea", island: "deportes" },
  { id: "tarea-5", title: "Examen rápido", description: "Responde 10 preguntas", coins: 40, type: "tarea", island: "ingenieria" },
  { id: "tarea-backroom", title: "Aventura Médica del Backroom", description: "Explora el misterioso mundo del Backroom médico, resuelve acertijos de anatomía, laboratorio y cirugía para escapar con 350 monedas", coins: 350, type: "tarea", island: "medicina", link: "/components/backroom" },
];

const MOCK_MISIONES = [
  { id: "mision-1", title: "Explorador novato", description: "Visita 3 islas diferentes", coins: 200, progress: 0, total: 3, type: "mision" },
  { id: "mision-2", title: "Coleccionista", description: "Consigue 10 tokens", coins: 150, progress: 0, total: 10, type: "mision" },
  { id: "mision-3", title: "Ganador", description: "Gana 5 partidos", coins: 300, progress: 0, total: 5, type: "mision" },
  { id: "mision-4", title: "Estudiante modelo", description: "Completa 20 tareas", coins: 500, progress: 0, total: 20, type: "mision" },
  { id: "mision-backroom", title: "Maestro del Backroom", description: "Escapa completamente del Backroom una vez", coins: 500, progress: 0, total: 1, type: "mision", link: "/components/backroom" },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const island = searchParams.get("island");

  let tasks = [];
  
  if (type === "misiones") {
    tasks = MOCK_MISIONES;
  } else if (island) {
    tasks = MOCK_TAREAS.filter((t) => t.island === island);
  } else {
    tasks = MOCK_TAREAS;
  }

  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, tareaId } = body;

    const tarea = MOCK_TAREAS.find((t) => t.id === tareaId);
    if (!tarea) {
      const mision = MOCK_MISIONES.find((m) => m.id === tareaId);
      if (!mision) {
        return NextResponse.json({ error: "Tarea no encontrada" }, { status: 404 });
      }
      
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
      }

      const completedMisiones = JSON.parse(user.level || "[]");
      if (completedMisiones.includes(tareaId)) {
        return NextResponse.json({ error: "Misión ya completada" }, { status: 400 });
      }

      const currentCoins = parseInt(user.coins || "0") || 0;
      const newCoins = currentCoins + mision.coins;

      await prisma.user.update({
        where: { id: userId },
        data: { 
          coins: String(newCoins),
          level: JSON.stringify([...completedMisiones, tareaId])
        },
      });

      return NextResponse.json({
        success: true,
        message: `Misión completada: +${mision.coins} coins`,
        newCoins,
      });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
    }

    const completedTareas = JSON.parse(user.carrera || "[]");
    if (completedTareas.includes(tareaId)) {
      return NextResponse.json({ error: "Tarea ya completada" }, { status: 400 });
    }

    const currentCoins = parseInt(user.coins || "0") || 0;
    const newCoins = currentCoins + tarea.coins;

    await prisma.user.update({
      where: { id: userId },
      data: { 
        coins: String(newCoins),
        carrera: JSON.stringify([...completedTareas, tareaId])
      },
    });

    return NextResponse.json({
      success: true,
      message: `Tarea completada: +${tarea.coins} coins`,
      newCoins,
    });
  } catch (error) {
    return NextResponse.json({ error: "Error al completar tarea" }, { status: 500 });
  }
}