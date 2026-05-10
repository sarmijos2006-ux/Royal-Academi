"use server";

import { prisma } from "@/app/lib/prisma";

function isClient() {
  return typeof window !== "undefined";
}

function getLocalStorageUser() {
  if (!isClient()) return null;
  try {
    const stored = localStorage.getItem("currentUser");
    if (stored) return JSON.parse(stored);
  } catch {}
  return null;
}

function saveLocalStorageUser(user: any) {
  if (!isClient()) return;
  localStorage.setItem("currentUser", JSON.stringify(user));
}

export async function getUserCoins(userId: string) {
  const user = getLocalStorageUser();
  if (user && user.id === userId) {
    return parseInt(user.coins || "0");
  }
  return 0;
}

export async function addCoins(userId: string, amount: number) {
  const user = getLocalStorageUser();
  if (user && user.id === userId) {
    const current = parseInt(user.coins || "0") || 0;
    const newCoins = current + amount;
    user.coins = String(newCoins);
    saveLocalStorageUser(user);
    return newCoins;
  }
  return 0;
}

export async function spendCoins(userId: string, amount: number) {
  const user = getLocalStorageUser();
  if (user && user.id === userId) {
    const current = parseInt(user.coins || "0") || 0;
    if (current < amount) {
      return { success: false, message: "Coins insuficientes" };
    }
    user.coins = String(current - amount);
    saveLocalStorageUser(user);
    return { success: true, newCoins: current - amount };
  }
  return { success: false, message: "Usuario no encontrado" };
}

export async function addTokens(userId: string, amount: number) {
  const user = getLocalStorageUser();
  if (user && user.id === userId) {
    const current = parseInt(user.token || "0") || 0;
    const newTokens = current + amount;
    user.token = String(newTokens);
    saveLocalStorageUser(user);
    return newTokens;
  }
  return 0;
}

export async function getUserTokens(userId: string) {
  const user = getLocalStorageUser();
  if (user && user.id === userId) {
    return parseInt(user.token || "0");
  }
  return 0;
}

export async function completeTask(userId: string, taskId: string, coinsReward: number) {
  return await addCoins(userId, coinsReward);
}

export async function validatePurchase(userId: string, cost: number) {
  return await spendCoins(userId, cost);
}

export async function getUserProgress(userId: string) {
  const user = getLocalStorageUser();
  if (user && user.id === userId) {
    return { coins: user.coins, token: user.token, level: user.level };
  }
  return { coins: "0", token: "0", level: "1" };
}

export async function updateUserLevel(userId: string, newLevel: string) {
  const user = getLocalStorageUser();
  if (user && user.id === userId) {
    user.level = newLevel;
    saveLocalStorageUser(user);
  }
}

export async function createMision(userId: string, name: string, description: string, coins: number) {
  return await prisma.misiones.create({
    data: { name, description, coins: String(coins) },
  });
}

export async function getMisiones() {
  return await prisma.misiones.findMany();
}

export async function getRooms() {
  return await prisma.room.findMany({
    include: { puzzles: true },
    orderBy: { order: "asc" },
  });
}

export async function getRoomById(roomId: string) {
  return await prisma.room.findUnique({
    where: { id: roomId },
    include: { puzzles: true },
  });
}

export async function getUsers() {
  return await prisma.user.findMany();
}