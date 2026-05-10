"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface User {
  id: string;
  user: string;
  coins: string;
  token: string;
  level: string;
  carrera: string;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  syncUserToDb: (coins?: number, token?: number) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const syncUserToDb = async (coins?: number, token?: number) => {
    if (!user) return;
    try {
      const res = await fetch("/api/user/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          coins: coins !== undefined ? coins : parseInt(user.coins || "0"),
          token: token !== undefined ? token : parseInt(user.token || "0"),
        }),
      });
      const data = await res.json();
      if (data.id) {
        setUser({ ...user, coins: String(data.coins), token: String(data.token) });
        localStorage.setItem("currentUser", JSON.stringify({ ...user, coins: String(data.coins), token: String(data.token) }));
      }
    } catch (error) {
      console.error("Error syncing user:", error);
    }
  };

  const refreshUser = async () => {
    const stored = localStorage.getItem("currentUser");
    if (stored) {
      const localUser = JSON.parse(stored);
      try {
        const res = await fetch(`/api/user/sync?userId=${localUser.id}`);
        const dbUser = await res.json();
        if (dbUser.id) {
          setUser({ ...dbUser, coins: String(dbUser.coins), token: String(dbUser.token) });
          localStorage.setItem("currentUser", JSON.stringify({ ...dbUser, coins: String(dbUser.coins), token: String(dbUser.token) }));
        } else {
          setUser(localUser);
        }
      } catch {
        setUser(localUser);
      }
    }
  };

  useEffect(() => {
    const initUser = async () => {
      let stored = localStorage.getItem("currentUser");
      
      if (!stored) {
        const demoUser: User = {
          id: "demo-user",
          user: "Demo",
          coins: "0",
          token: "0",
          level: "1",
          carrera: "Medicina",
        };
        localStorage.setItem("currentUser", JSON.stringify(demoUser));
        stored = JSON.stringify(demoUser);
      }

      const localUser = JSON.parse(stored);
      try {
        const res = await fetch(`/api/user/sync?userId=${localUser.id}`);
        const dbUser = await res.json();
        if (dbUser.id) {
          setUser({ ...dbUser, coins: String(dbUser.coins), token: String(dbUser.token) });
          localStorage.setItem("currentUser", JSON.stringify({ ...dbUser, coins: String(dbUser.coins), token: String(dbUser.token) }));
        } else {
          setUser(localUser);
        }
      } catch {
        setUser(localUser);
      }
      setIsLoading(false);
    };

    initUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, isLoading, refreshUser, syncUserToDb }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}