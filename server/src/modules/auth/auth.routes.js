import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authRequired } from "../../shared/middleware/authRequired.js";
import { validate } from "../../shared/middleware/validate.js";
import { login, logout, me, register } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: "TOO_MANY_ATTEMPTS", message: "Too many login attempts. Please try again later." },
});

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.get("/me", authRequired, me);
router.post("/logout", authRequired, logout);

export default router;
