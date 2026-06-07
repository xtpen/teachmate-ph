import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { errorHandler } from "./shared/errors/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import attendanceRoutes from "./modules/attendance/attendance.routes.js";
import classRoutes from "./modules/classes/classes.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import studentRoutes from "./modules/students/students.routes.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "TeachMate PH API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/classes/:classId/attendance", attendanceRoutes);
app.use("/api/classes/:classId/students", studentRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, code: "NOT_FOUND", message: "The requested resource was not found." });
});

app.use(errorHandler);
