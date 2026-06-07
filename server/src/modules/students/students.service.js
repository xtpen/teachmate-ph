import { AppError } from "../../shared/errors/AppError.js";
import { findClassByTeacher } from "../classes/classes.repository.js";
import { createStudentInClass, deactivateStudentInClass, findStudentByClass, findStudentsByClass, updateStudentInClass } from "./students.repository.js";

export async function listStudents(teacherId, classId) {
  const classRecord = await findClassByTeacher(classId, teacherId);
  if (!classRecord) {
    throw new AppError("Class was not found.", 404, "CLASS_NOT_FOUND");
  }

  return findStudentsByClass(classId);
}

export async function createStudent(teacherId, classId, data) {
  const classRecord = await findClassByTeacher(classId, teacherId);
  if (!classRecord) {
    throw new AppError("Class was not found.", 404, "CLASS_NOT_FOUND");
  }

  return createStudentInClass(classId, data);
}

export async function updateStudent(teacherId, classId, studentId, data) {
  const classRecord = await findClassByTeacher(classId, teacherId);
  if (!classRecord) {
    throw new AppError("Class was not found.", 404, "CLASS_NOT_FOUND");
  }

  const student = await findStudentByClass(studentId, classId);
  if (!student) {
    throw new AppError("Student was not found.", 404, "STUDENT_NOT_FOUND");
  }

  return updateStudentInClass(studentId, classId, data);
}

export async function deleteStudent(teacherId, classId, studentId) {
  const classRecord = await findClassByTeacher(classId, teacherId);
  if (!classRecord) {
    throw new AppError("Class was not found.", 404, "CLASS_NOT_FOUND");
  }

  const student = await findStudentByClass(studentId, classId);
  if (!student) {
    throw new AppError("Student was not found.", 404, "STUDENT_NOT_FOUND");
  }

  return deactivateStudentInClass(studentId, classId);
}
