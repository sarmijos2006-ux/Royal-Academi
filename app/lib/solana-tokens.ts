import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";

export const PROGRAM_ID = new PublicKey("JEEAN5gxkHwMSQwuPrzRWyT2kWgJja4WeysbtXf8sbX2");
export const TOKEN_DECIMALS = 6;

export interface TokenBalance {
  amount: number;
  formatted: string;
  hasTokens: boolean;
}

export async function getSolanaTokenBalance(walletAddress: string): Promise<TokenBalance> {
  try {
    const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
    const owner = new PublicKey(walletAddress);
    
    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(owner, {
      programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    });

    let totalAmount = 0;
    let foundToken = false;

    for (const account of tokenAccounts.value) {
      const mint = account.account.data.parsed?.info?.mint;
      if (mint === PROGRAM_ID.toBase58()) {
        totalAmount = Number(account.account.data.parsed?.info?.tokenAmount?.amount || 0);
        foundToken = true;
        break;
      }
    }

    const formatted = foundToken ? (totalAmount / Math.pow(10, TOKEN_DECIMALS)).toFixed(2) : "0.00";

    return {
      amount: totalAmount,
      formatted,
      hasTokens: foundToken && totalAmount > 0,
    };
  } catch (error) {
    console.error("Error fetching Solana tokens:", error);
    return {
      amount: 0,
      formatted: "0.00",
      hasTokens: false,
    };
  }
}

export function formatTokenAmount(rawAmount: number): string {
  return (rawAmount / Math.pow(10, TOKEN_DECIMALS)).toFixed(2);
}

export function convertGameTokensToSolana(gameTokens: number): number {
  return gameTokens * Math.pow(10, TOKEN_DECIMALS);
}

export function convertSolanaToGameTokens(solanaAmount: number): number {
  return solanaAmount / Math.pow(10, TOKEN_DECIMALS);
}