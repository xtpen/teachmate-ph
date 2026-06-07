import { AppError } from "../../shared/errors/AppError.js";
import { createClassForTeacher, findClassByTeacher, findClassesByTeacher } from "./classes.repository.js";

export function listClasses(teacherId) {
  return findClassesByTeacher(teacherId);
}

export async function createClass(teacher, data) {
  if (teacher.teacherType === "ELEMENTARY") {
    const existingClasses = await findClassesByTeacher(teacher.id);
    if (existingClasses.length >= 1) {
      throw new AppError("Elementary teachers can only create one main class.", 409, "ELEMENTARY_CLASS_LIMIT");
    }
  }

  return createClassForTeacher(teacher.id, data);
}

export async function getClassDetails(teacherId, classId) {
  const classRecord = await findClassByTeacher(classId, teacherId);
  if (!classRecord) {
    throw new AppError("Class was not found.", 404, "CLASS_NOT_FOUND");
  }
  return classRecord;
}
