import { prisma } from "../../config/prisma.js";

export function findTeacherByEmail(email) {
  return prisma.teacher.findUnique({ where: { email } });
}

export function createTeacher(data) {
  return prisma.teacher.create({ data });
}
