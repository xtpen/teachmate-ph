import { z } from "zod";

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().trim().optional().nullable()
);

export const createStudentSchema = z.object({
  params: z.object({
    classId: z.string().min(1, "Class is required."),
  }),
  body: z.object({
    firstName: z.string().trim().min(1, "First name is required."),
    middleName: optionalText,
    lastName: z.string().trim().min(1, "Last name is required."),
    learnerRef: optionalText,
    sex: optionalText,
    age: z.preprocess(
      (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
      z.number().int().min(1, "Age must be at least 1.").max(30, "Age must be realistic for an elementary record.").optional().nullable()
    ),
    contactNumber: optionalText,
    learningModality: optionalText,
    remarks: optionalText,
    houseNumberAndStreet: optionalText,
    barangay: optionalText,
    cityMunicipality: optionalText,
    province: optionalText,
    fatherName: optionalText,
    fatherContactNumber: optionalText,
    motherName: optionalText,
    motherContactNumber: optionalText,
    guardianName: optionalText,
    guardianRelationship: optionalText,
    guardianContactNumber: optionalText,
    schoolName: optionalText,
    gradeLevel: optionalText,
    section: optionalText,
    previousSchool: optionalText,
  }),
});

export const updateStudentSchema = createStudentSchema.extend({
  params: createStudentSchema.shape.params.extend({
    studentId: z.string().min(1, "Student is required."),
  }),
});

export const deleteStudentSchema = z.object({
  params: z.object({
    classId: z.string().min(1, "Class is required."),
    studentId: z.string().min(1, "Student is required."),
  }),
});
