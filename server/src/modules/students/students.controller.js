import { asyncHandler } from "../../shared/middleware/asyncHandler.js";
import { writeAuditLog } from "../audit-logs/auditLog.service.js";
import { createStudent, deleteStudent, listStudents, updateStudent } from "./students.service.js";

export const getStudents = asyncHandler(async (req, res) => {
  const students = await listStudents(req.teacher.id, req.validated.params.classId);
  res.json({ success: true, data: { students } });
});

export const postStudent = asyncHandler(async (req, res) => {
  const student = await createStudent(req.teacher.id, req.validated.params.classId, req.validated.body);
  await writeAuditLog({
    teacherId: req.teacher.id,
    action: "STUDENT_CREATED",
    entityType: "Student",
    entityId: student.id,
    description: `Added student ${student.firstName} ${student.lastName}.`,
    req,
  });
  res.status(201).json({ success: true, data: { student } });
});

export const putStudent = asyncHandler(async (req, res) => {
  const student = await updateStudent(
    req.teacher.id,
    req.validated.params.classId,
    req.validated.params.studentId,
    req.validated.body
  );
  await writeAuditLog({
    teacherId: req.teacher.id,
    action: "STUDENT_UPDATED",
    entityType: "Student",
    entityId: student.id,
    description: `Updated student ${student.firstName} ${student.lastName}.`,
    req,
  });
  res.json({ success: true, data: { student } });
});

export const deleteStudentRecord = asyncHandler(async (req, res) => {
  const student = await deleteStudent(req.teacher.id, req.validated.params.classId, req.validated.params.studentId);
  await writeAuditLog({
    teacherId: req.teacher.id,
    action: "STUDENT_DELETED",
    entityType: "Student",
    entityId: student.id,
    description: `Deleted student ${student.firstName} ${student.lastName}.`,
    req,
  });
  res.json({ success: true, data: { student } });
});
