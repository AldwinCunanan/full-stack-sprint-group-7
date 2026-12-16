/**
 * Repository: transactionRepo
 * 
 * Purpose:
 * Handles data access and CRUD operations for transaction records. 
 * Currently interacts with pre-loaded mock test data, keeping data storage details 
 * completely decoupled from business logic and React state.
 */

import { transactionRepo, type UserWalletResponse } from "../repositories/transactionRepo";
import type { Transaction } from "../../../../shared/types/userProfile";

export const walletService = {
  validateAmount(
    value: string,
    currentBalance: number,
    isWithdrawal: boolean
  ): string {
    const num = Number(value);

    if (!value.trim() || !Number.isFinite(num) || num <= 0) {
      return "Please enter a valid amount greater than $0.";
    }

    if (isWithdrawal && num > currentBalance) {
      return "Insufficient funds! You cannot withdraw more than your available credit.";
    }

    return "";
  },

  async fetchWallet(token: string | null): Promise<UserWalletResponse> {
    return await transactionRepo.getWallet(token);
  },

  async fetchTransactions(token: string | null): Promise<Transaction[]> {
    return await transactionRepo.getAll(token);
  },

  async addTransaction(
    type: "Deposit" | "Withdrawal",
    amount: number,
    token: string | null
  ): Promise<Transaction> {
    return await transactionRepo.add({ type, amount }, token);
  },

  async deleteTransaction(id: number, token: string | null): Promise<void> {
    await transactionRepo.delete(id, token);
  }
};