import { asyncHandler } from "../../shared/middleware/asyncHandler.js";
import { writeAuditLog } from "../audit-logs/auditLog.service.js";
import { getAttendance, saveAttendance } from "./attendance.service.js";

export const getClassAttendance = asyncHandler(async (req, res) => {
  const attendance = await getAttendance(req.teacher.id, req.validated.params.classId, req.validated.query.date);
  res.json({ success: true, data: attendance });
});

export const saveClassAttendance = asyncHandler(async (req, res) => {
  const result = await saveAttendance(req.teacher.id, req.validated.params.classId, req.validated.body.date, req.validated.body.records);
  await writeAuditLog({
    teacherId: req.teacher.id,
    action: "ATTENDANCE_SAVED",
    entityType: "Class",
    entityId: req.validated.params.classId,
    description: `Saved attendance for ${result.date}.`,
    req,
  });

  res.json({ success: true, data: result, message: "Attendance saved." });
});
