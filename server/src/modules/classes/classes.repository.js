import { prisma } from "../../config/prisma.js";

export function createClassForTeacher(teacherId, data) {
  return prisma.class.create({
    data: {
      teacherId,
      name: data.name,
      subject: data.subject,
      gradeLevel: data.gradeLevel,
      schoolYear: data.schoolYear,
      section: data.section || null,
    },
    include: { _count: { select: { students: true } } },
  });
}

export function findClassesByTeacher(teacherId) {
  return prisma.class.findMany({
    where: { teacherId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { students: true } } },
  });
}

export function findClassByTeacher(classId, teacherId) {
  return prisma.class.findFirst({
    where: { id: classId, teacherId },
    include: {
      students: { where: { isActive: true }, orderBy: [{ lastName: "asc" }, { firstName: "asc" }] },
      _count: { select: { students: true } },
    },
  });
}
