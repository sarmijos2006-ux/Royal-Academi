"use client";

import { useState, useEffect, useCallback } from "react";
import { Connection, PublicKey, Transaction, clusterApiUrl } from "@solana/web3.js";

export const PROGRAM_ID = new PublicKey("JEEAN5gxkHwMSQwuPrzRWyT2kWgJja4WeysbtXf8sbX2");
export const TOKEN_DECIMALS = 6;
export const MINT_AUTHORITY_SEED = "mint_authority";
export const CONFIG_SEED = "config";

export interface WalletState {
  connected: boolean;
  publicKey: string | null;
  loading: boolean;
}

export interface MintInfo {
  address: string;
  supply: number;
  decimals: number;
}

export async function getTokenAccounts(connection: Connection, owner: PublicKey) {
  try {
    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(owner, {
      programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    });
    return tokenAccounts.value;
  } catch {
    return [];
  }
}

export async function getSolanaTokenBalance(connection: Connection, owner: PublicKey, mintAddress: string): Promise<number> {
  try {
    const accounts = await getTokenAccounts(connection, owner);
    for (const account of accounts) {
      const mint = account.account.data.parsed?.info?.mint;
      if (mint === mintAddress) {
        return Number(account.account.data.parsed?.info?.tokenAmount?.amount || 0);
      }
    }
    return 0;
  } catch {
    return 0;
  }
}

export function formatTokenAmount(raw: number, decimals: number = TOKEN_DECIMALS): string {
  return (raw / Math.pow(10, decimals)).toFixed(4);
}

export const MINT_ADDRESS = "6YjPcPWW4Nb1rS5xM4vNp8a4gLvGd9Z4dFmL9mFbP1m";

export const GAME_TOKEN_CONFIG = {
  pricePerToken: 100,
  tokensPerPurchase: 1,
  maxPerTransaction: 1000000,
};