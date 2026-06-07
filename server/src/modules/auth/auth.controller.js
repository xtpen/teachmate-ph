import { asyncHandler } from "../../shared/middleware/asyncHandler.js";
import { writeAuditLog } from "../audit-logs/auditLog.service.js";
import { findTeacherForAudit, loginTeacher, registerTeacher } from "./auth.service.js";

export const register = asyncHandler(async (req, res) => {
  const result = await registerTeacher(req.validated.body);
  await writeAuditLog({
    teacherId: result.teacher.id,
    action: "REGISTER",
    entityType: "Teacher",
    entityId: result.teacher.id,
    description: "Teacher account created.",
    req,
  });

  res.status(201).json({ success: true, data: result });
});

export const login = asyncHandler(async (req, res, next) => {
  try {
    const result = await loginTeacher(req.validated.body);
    await writeAuditLog({
      teacherId: result.teacher.id,
      action: "LOGIN",
      entityType: "Teacher",
      entityId: result.teacher.id,
      description: "Teacher logged in.",
      req,
    });

    res.json({ success: true, data: result });
  } catch (error) {
    const teacher = await findTeacherForAudit(req.validated.body.email);
    if (teacher) {
      await writeAuditLog({
        teacherId: teacher.id,
        action: "LOGIN_FAILED",
        entityType: "Teacher",
        entityId: teacher.id,
        description: "Failed login attempt.",
        req,
      });
    }
    next(error);
  }
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { teacher: req.teacher } });
});

export const logout = asyncHandler(async (req, res) => {
  await writeAuditLog({
    teacherId: req.teacher.id,
    action: "LOGOUT",
    entityType: "Teacher",
    entityId: req.teacher.id,
    description: "Teacher logged out.",
    req,
  });

  res.json({ success: true, message: "Logged out successfully." });
});
