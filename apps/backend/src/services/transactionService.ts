import { prisma } from "../db/prisma.ts";
import { transactionRepo } from "../repositories/transactionRepository.ts";
import { TransactionType } from "../generated/prisma/client.ts";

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

  calculateBalance(
    transactions: { type: TransactionType; amount: { toNumber(): number } }[]
  ): number {
    return transactions.reduce((balance, tx) => {
      const amount = tx.amount.toNumber();
      return tx.type === "Deposit" ? balance + amount : balance - amount;
    }, 0);
  },

  async fetchTransactions(userId: number) {
    return await transactionRepo.getAll(userId);
  },

  async addTransaction(
    userId: number,
    type: TransactionType,
    amount: number
  ) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Please enter a valid amount greater than $0.");
    }

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { credits: true }
      });

      if (!user) {
        throw new Error("User not found.");
      }

      const currentBalance = user.credits.toNumber();

      if (type === "Withdrawal" && amount > currentBalance) {
        throw new Error("Insufficient funds!");
      }

      const decimalAmount = amount.toFixed(2);

      const transaction = await tx.transaction.create({
        data: {
          userId,
          type,
          amount: decimalAmount
        }
      });

      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          credits: {
            increment:
              type === "Deposit"
                ? decimalAmount
                : (-Number(decimalAmount)).toFixed(2)
          }
        }
      });

      return {
        transaction,
        credits: updatedUser.credits
      };
    });

    return {
      ...result.transaction,
      amount: result.transaction.amount.toNumber(),
      date: result.transaction.date.toLocaleDateString()
    };
  },

  async deleteTransaction(userId: number, id: number) {
    const result = await prisma.transaction.deleteMany({
      where: { id, userId }
    });

    if (result.count === 0) {
      throw new Error("Transaction not found.");
    }
  },

  async fetchWallet(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        dob: true,
        favoriteRacer: true,
        favoriteTrack: true,
        credits: true,
        totalProfit: true,
        transactions: {
          orderBy: { date: "desc" }
        }
      }
    });

    if (!user) {
      throw new Error("User not found.");
    }

    return {
      wallet: {
        credits: user.credits.toNumber(),
        transactions: user.transactions.map((tx) => ({
          ...tx,
          amount: tx.amount.toNumber(),
          date: tx.date.toLocaleDateString()
        }))
      },
      profile: {
        id: user.id,
        username: user.username,
        dob: user.dob ? user.dob.toISOString().split("T")[0] : "Not set",
        favoriteRacer: user.favoriteRacer ?? "Not set",
        favoriteTrack: user.favoriteTrack ?? "Not set",
        credits: user.credits.toNumber(),
        totalProfit: user.totalProfit.toNumber()
      }
    };
  }
};