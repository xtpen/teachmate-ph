import { prisma } from "../../config/prisma.js";

export function createStudentInClass(classId, data) {
  return prisma.student.create({
    data: { classId, ...studentData(data) },
  });
}

export function findStudentsByClass(classId) {
  return prisma.student.findMany({
    where: { classId, isActive: true },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
}

export function findStudentByClass(studentId, classId) {
  return prisma.student.findFirst({
    where: { id: studentId, classId, isActive: true },
  });
}

export function updateStudentInClass(studentId, classId, data) {
  return prisma.student.update({
    where: { id: studentId },
    data: studentData(data),
  });
}

export function deactivateStudentInClass(studentId, classId) {
  return prisma.student.update({
    where: { id: studentId },
    data: { isActive: false },
  });
}

function studentData(data) {
  return {
    firstName: data.firstName,
    middleName: data.middleName || null,
    lastName: data.lastName,
    learnerRef: data.learnerRef || null,
    sex: data.sex || null,
    age: data.age || null,
    contactNumber: data.contactNumber || null,
    learningModality: data.learningModality || null,
    remarks: data.remarks || null,
    houseNumberAndStreet: data.houseNumberAndStreet || null,
    barangay: data.barangay || null,
    cityMunicipality: data.cityMunicipality || null,
    province: data.province || null,
    fatherName: data.fatherName || null,
    fatherContactNumber: data.fatherContactNumber || null,
    motherName: data.motherName || null,
    motherContactNumber: data.motherContactNumber || null,
    guardianName: data.guardianName || null,
    guardianRelationship: data.guardianRelationship || null,
    guardianContactNumber: data.guardianContactNumber || null,
    schoolName: data.schoolName || null,
    gradeLevel: data.gradeLevel || null,
    section: data.section || null,
    previousSchool: data.previousSchool || null,
  };
}
