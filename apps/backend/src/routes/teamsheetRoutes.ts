
import { Router } from "express";
import { teamsheetController } from "../controllers/teamsheetController.ts";
import { validateTeamsheetBody } from "../validations/teamsheetValidation.ts";
import { requireUser } from "../middleware/requireUser.ts";

const router = Router();

router.get("/", teamsheetController.getAll)
router.post("/", requireUser, validateTeamsheetBody, teamsheetController.create)
router.delete("/:id", requireUser, teamsheetController.delete)

export const teamsheetsRoutes = router;