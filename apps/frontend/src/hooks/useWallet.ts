/**
 * Custom Hook: useWallet
 * 
 * Purpose:
 * Manages presentation-level React state for user credits, transaction history, and UI error messages.
 * 
 * Returned Values & Uses:
 * - credits: current numeric credit balance for display in UI components.
 * - transactions: list of logged transaction objects.
 * - errorMsg: active validation error string (or empty if no error).
 * - deposit(amount): async function to handle credit deposits via walletService.
 * - withdraw(amount): async function to handle credit withdrawals via walletService.
 * - removeTransaction(id): function to delete a logged transaction record.
 */
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@clerk/react";
import type { Transaction } from "../../../../shared/types/userProfile";
import { walletService } from "../services/walletService";
import type { UserWalletResponse } from "../repositories/transactionRepo";

export function useWallet() {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [credits, setCredits] = useState<number>(0);
  const [profile, setProfile] = useState<UserWalletResponse["profile"] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  const loadWalletData = useCallback(async () => {
    if (!isSignedIn || !userId) {
      setTransactions([]);
      setCredits(0);
      setProfile(null);
      setErrorMsg("");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");

      const token = await getToken();
      const data = await walletService.fetchWallet(token);

      setTransactions(data.wallet.transactions);
      setCredits(data.wallet.credits);
      setProfile(data.profile);
    } catch {
      setErrorMsg("Failed to load wallet data.");
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, userId, getToken]);

  useEffect(() => {
    if (!isLoaded) return;
    loadWalletData();
  }, [isLoaded, loadWalletData]);

  const deposit = async (amountStr: string): Promise<boolean> => {
    const error = walletService.validateAmount(amountStr, credits, false);
    if (error) {
      setErrorMsg(error);
      return false;
    }

    try {
      setErrorMsg("");
      const token = await getToken();
      await walletService.addTransaction("Deposit", Number(amountStr), token);
      await loadWalletData();
      return true;
    } catch {
      setErrorMsg("Failed to process deposit.");
      return false;
    }
  };

  const withdraw = async (amountStr: string): Promise<boolean> => {
    const error = walletService.validateAmount(amountStr, credits, true);
    if (error) {
      setErrorMsg(error);
      return false;
    }

    try {
      setErrorMsg("");
      const token = await getToken();
      await walletService.addTransaction("Withdrawal", Number(amountStr), token);
      await loadWalletData();
      return true;
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to process withdrawal."
      );
      return false;
    }
  };

  const removeTransaction = async (id: number): Promise<void> => {
    try {
      setErrorMsg("");
      const token = await getToken();
      await walletService.deleteTransaction(id, token);
      await loadWalletData();
    } catch {
      setErrorMsg("Failed to delete transaction.");
    }
  };

  return {
    credits,
    setCredits,
    transactions,
    setTransactions,
    profile,
    loading,
    errorMsg,
    deposit,
    withdraw,
    removeTransaction,
    refreshWallet:loadWalletData
  };
}