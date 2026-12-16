/**
 * Repository: transactionRepo
 * 
 * Purpose:
 * Handles data access and CRUD operations for transaction records. 
 * Currently interacts with pre-loaded mock test data, keeping data storage details 
 * completely decoupled from business logic and React state.
 */

import type { Transaction, Wallet } from "../../../../shared/types/userProfile";

const API_URL = "http://localhost:3000/api/wallet";

export interface UserWalletResponse {
  wallet: Wallet;
  profile: {
    id: number;
    username: string;
    dob: string;
    favoriteRacer: string;
    favoriteTrack: string;
    credits: number;
    totalProfit: number;
  };
}

function authHeaders(token: string | null, includeJson = false): HeadersInit {
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

export const transactionRepo = {
  async getAll(token: string | null): Promise<Transaction[]> {
    const response = await fetch(`${API_URL}/transactions`, {
      headers: authHeaders(token)
    });

    if (!response.ok) {
      throw new Error("Failed to fetch transactions.");
    }

    const data = await response.json();
    return data.transactions;
  },

  async add(
    data: { type: "Deposit" | "Withdrawal"; amount: number },
    token: string | null
  ): Promise<Transaction> {
    const endpoint = data.type === "Deposit" ? "deposit" : "withdraw";

    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: "POST",
      headers: authHeaders(token, true),
      body: JSON.stringify({ amount: data.amount })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || "Failed to add transaction.");
    }

    const result = await response.json();
    return result.transaction;
  },

  async delete(id: number, token: string | null): Promise<void> {
    const response = await fetch(`${API_URL}/transactions/${id}`, {
      method: "DELETE",
      headers: authHeaders(token)
    });

    if (!response.ok) {
      throw new Error("Failed to delete transaction.");
    }
  },

  async getWallet(token: string | null): Promise<UserWalletResponse> {
    const response = await fetch(API_URL, {
      headers: authHeaders(token)
    });

    if (!response.ok) {
      throw new Error("Failed to fetch wallet.");
    }

    const data = await response.json();
    return {
      wallet: data.wallet,
      profile: data.profile
    };
  }
};