import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../errors/AppError.js";

export function authRequired(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return next(new AppError("Please log in to continue.", 401, "UNAUTHORIZED"));
  }

  try {
    req.teacher = jwt.verify(token, env.jwtSecret);
    return next();
  } catch {
    return next(new AppError("Your session has expired. Please log in again.", 401, "SESSION_EXPIRED"));
  }
}
