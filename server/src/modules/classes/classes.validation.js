import { z } from "zod";

export const createClassSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Class name is required."),
    subject: z.string().min(2, "Subject is required."),
    gradeLevel: z.string().min(1, "Grade level is required."),
    schoolYear: z.string().min(4, "School year is required."),
    section: z.string().optional().nullable(),
  }),
});

export const classIdSchema = z.object({
  params: z.object({
    classId: z.string().min(1, "Class is required."),
  }),
});
