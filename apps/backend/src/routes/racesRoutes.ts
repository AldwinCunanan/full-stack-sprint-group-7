import { Router } from "express";
import { racesController } from "../controllers/racesController.ts";
import { validateRaceBody } from "../validations/racesValidation.ts";
import { requireAdmin } from "../middleware/requireAdmin.ts";
import { requireUser } from "../middleware/requireUser.ts";

export const racesRoutes = Router();

racesRoutes.get("/", racesController.getRaces);
racesRoutes.get("/:id", requireUser, racesController.getRaceById);
racesRoutes.post("/", requireAdmin, validateRaceBody, racesController.addRace);
racesRoutes.delete("/:id", requireAdmin, racesController.deleteRace);
 
