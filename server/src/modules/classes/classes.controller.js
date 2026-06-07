import { asyncHandler } from "../../shared/middleware/asyncHandler.js";
import { writeAuditLog } from "../audit-logs/auditLog.service.js";
import { createClass, getClassDetails, listClasses } from "./classes.service.js";

export const getClasses = asyncHandler(async (req, res) => {
  const classes = await listClasses(req.teacher.id);
  res.json({ success: true, data: { classes } });
});

export const postClass = asyncHandler(async (req, res) => {
  const classRecord = await createClass(req.teacher, req.validated.body);
  await writeAuditLog({
    teacherId: req.teacher.id,
    action: "CLASS_CREATED",
    entityType: "Class",
    entityId: classRecord.id,
    description: `Created class ${classRecord.name}.`,
    req,
  });
  res.status(201).json({ success: true, data: { class: classRecord } });
});

export const getClass = asyncHandler(async (req, res) => {
  const classRecord = await getClassDetails(req.teacher.id, req.validated.params.classId);
  res.json({ success: true, data: { class: classRecord } });
});
