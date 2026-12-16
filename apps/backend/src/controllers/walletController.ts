import type { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { walletService } from "../services/transactionService.ts";
import { userRepo } from "../repositories/userRepo.ts";

async function getDbUser(req: Request) {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) {
    throw new Error("Unauthorized");
  }
  return userRepo.findOrCreate(clerkId);
}

export const walletController = {
  async getTransactions(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await getDbUser(req);
      const transactions = await walletService.fetchTransactions(user.id);

      return res.status(200).json({
        message: "Transactions retrieved successfully.",
        transactions: transactions.map((tx) => ({
          ...tx,
          amount: tx.amount.toNumber(),
          date: tx.date.toLocaleDateString()
        }))
      });
    } catch (error) {
      next(error);
    }
  },

  async getWallet(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await getDbUser(req);
      const { wallet, profile } = await walletService.fetchWallet(user.id);

      return res.status(200).json({
        message: "Wallet retrieved successfully.",
        wallet,
        profile
      });
    } catch (error) {
      next(error);
    }
  },

  async deposit(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await getDbUser(req);
      const amount = Number(req.body.amount);

      const transaction = await walletService.addTransaction(
        user.id,
        "Deposit",
        amount
      );

      return res.status(201).json({
        message: "Deposit successful.",
        transaction
      });
    } catch (error) {
      next(error);
    }
  },

  async withdraw(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await getDbUser(req);
      const amount = Number(req.body.amount);

      const transaction = await walletService.addTransaction(
        user.id,
        "Withdrawal",
        amount
      );

      return res.status(201).json({
        message: "Withdrawal successful.",
        transaction
      });
    } catch (error) {
      if (error instanceof Error && error.message === "Insufficient funds!") {
        return res.status(400).json({ message: error.message });
      }
      next(error);
    }
  },

  async deleteTransaction(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await getDbUser(req);
      const id = Number(req.params.id);

      await walletService.deleteTransaction(user.id, id);

      return res.status(200).json({
        message: "Transaction deleted successfully."
      });
    } catch (error) {
      if (error instanceof Error && error.message === "Transaction not found.") {
        return res.status(404).json({ message: error.message });
      }
      next(error);
    }
  }
};