import { z } from "zod";

const statusSchema = z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]);

export const getAttendanceSchema = z.object({
  params: z.object({
    classId: z.string().min(1, "Class is required."),
  }),
  query: z.object({
    date: z.string().min(10, "Date is required."),
  }),
});

export const saveAttendanceSchema = z.object({
  params: z.object({
    classId: z.string().min(1, "Class is required."),
  }),
  body: z.object({
    date: z.string().min(10, "Date is required."),
    records: z.array(
      z.object({
        studentId: z.string().min(1, "Student is required."),
        status: statusSchema,
        remarks: z.string().optional().nullable(),
      })
    ).min(1, "At least one attendance record is required."),
  }),
});
