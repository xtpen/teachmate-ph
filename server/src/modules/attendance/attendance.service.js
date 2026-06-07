import { AppError } from "../../shared/errors/AppError.js";
import { findClassByTeacher } from "../classes/classes.repository.js";
import { findAttendanceForClassDate, saveAttendanceRecords } from "./attendance.repository.js";

export async function getAttendance(teacherId, classId, dateText) {
  const classRecord = await findClassByTeacher(classId, teacherId);
  if (!classRecord) {
    throw new AppError("Class was not found.", 404, "CLASS_NOT_FOUND");
  }

  const date = normalizeDate(dateText);
  const existingRecords = await findAttendanceForClassDate(classId, date);
  const recordsByStudent = new Map(existingRecords.map((record) => [record.studentId, record]));

  return {
    class: classRecord,
    date: dateText,
    records: classRecord.students.map((student) => {
      const record = recordsByStudent.get(student.id);
      return {
        student,
        status: record?.status || null,
        remarks: record?.remarks || "",
        saved: Boolean(record),
      };
    }),
  };
}

export async function saveAttendance(teacherId, classId, dateText, records) {
  const classRecord = await findClassByTeacher(classId, teacherId);
  if (!classRecord) {
    throw new AppError("Class was not found.", 404, "CLASS_NOT_FOUND");
  }

  const validStudentIds = new Set(classRecord.students.map((student) => student.id));
  const hasInvalidStudent = records.some((record) => !validStudentIds.has(record.studentId));
  if (hasInvalidStudent) {
    throw new AppError("Attendance includes a student outside this class.", 403, "INVALID_STUDENT_FOR_CLASS");
  }

  const date = normalizeDate(dateText);
  const savedRecords = await saveAttendanceRecords(classId, date, records);

  return { count: savedRecords.length, date: dateText };
}

function normalizeDate(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  if (!year || !month || !day) {
    throw new AppError("Please choose a valid date.", 400, "INVALID_DATE");
  }

  return new Date(Date.UTC(year, month - 1, day));
}
