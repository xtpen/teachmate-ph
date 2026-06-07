import { ZodError } from "zod";
import { env } from "../../config/env.js";

export function errorHandler(error, req, res, next) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: error.errors[0]?.message || "Please check the submitted information.",
    });
  }

  const statusCode = error.statusCode || 500;
  const message = error.isOperational
    ? error.message
    : "Something went wrong. Please try again.";

  if (env.nodeEnv !== "test") {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    code: error.code || "SERVER_ERROR",
    message,
  });
}
