import "dotenv/config";
import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express"
import { racesRoutes } from "./routes/racesRoutes.ts";
import type {
  Request,
  Response,
  NextFunction
} from "express";
import { racerRoutes } from "./routes/racerRoutes.ts";
import { teamsheetsRoutes } from "./routes/teamsheetRoutes.ts";
import { clerkMiddleware } from "@clerk/express";
import walletRoutes from "./routes/walletRoutes.ts"

 
const app = express();
 
const frontendUrl = process.env.FRONTEND_URL;
 
if (!frontendUrl) {
  throw new Error("FRONTEND_URL is required");
}
 
app.use(cors({ origin: frontendUrl }));

app.use(
  clerkMiddleware({
    authorizedParties: [frontendUrl],
  })
);

app.use(express.json());
app.use(clerkMiddleware());

app.use("/api/races", racesRoutes);
 
app.use((req, _res, next) => {
  console.log(req.method, req.url);
  next();
});

app.use("/api/races", racesRoutes);
app.use("/api/wallet", walletRoutes)
app.use("/api/racers", racerRoutes);
app.use("/api/teamsheets", teamsheetsRoutes);
 
// Central error handler
app.use((
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(error);
  res.status(500).json({
    error: "Unexpected server error"
  });
});
 
export default app;
