import type { Dispatch, SetStateAction } from "react";

export interface Transaction {
    id: number;
    type: "Deposit" | "Withdrawal";
    amount: number;
    date: string;
}

export interface UserProfileProps {
    credits: number;
    setCredits: Dispatch<SetStateAction<number>>;
    transactions: Transaction[];
    setTransactions: Dispatch<SetStateAction<Transaction[]>>;
}

export interface ProfileData {
    id: number;
    username: string;
    dob: string;
    favoriteRacer: string;
    favoriteTrack: string;
    credits: number;
    totalProfit: number;
    bettingStats: {
        activeBets: number;
        wonBets: number;
        totalBets: number;
    }
}

export interface Wallet {
  credits: number;
  transactions: Transaction[];
}
