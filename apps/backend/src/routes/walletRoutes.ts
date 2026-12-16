import { Router } from "express";
import { walletController } from "../controllers/walletController.ts";
import { requireUser } from "../middleware/requireUser.ts";
import {
  validateWalletAmount,
  validateTransactionId
} from "../validations/walletValidation.ts";

const router = Router();

router.use(requireUser)

// GET: Retrieve wallet data & profile for logged-in user
router.get("/", walletController.getWallet);

// GET: Retrieve all transactions for a user
router.get("/transactions", walletController.getTransactions);

// POST: Deposit credits
router.post("/deposit", validateWalletAmount, walletController.deposit);

// POST: Withdraw credits
router.post("/withdraw", validateWalletAmount, walletController.withdraw);

// DELETE: Delete a transaction
router.delete(
  "/transactions/:id",
  validateTransactionId,
  walletController.deleteTransaction
);

export default router;
