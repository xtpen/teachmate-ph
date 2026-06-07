import { Router } from "express";
import { authRequired } from "../../shared/middleware/authRequired.js";
import { getSummary } from "./dashboard.controller.js";

const router = Router();

router.use(authRequired);
router.get("/summary", getSummary);

export default router;
