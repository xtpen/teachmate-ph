import bcrypt from "bcryptjs";
import { AppError } from "../../shared/errors/AppError.js";
import { createAccessToken } from "../../shared/utils/tokens.js";
import { createTeacher, findTeacherByEmail } from "./auth.repository.js";

export async function registerTeacher({ name, email, password, teacherType }) {
  const existingTeacher = await findTeacherByEmail(email);
  if (existingTeacher) {
    throw new AppError("An account with this email already exists.", 409, "EMAIL_ALREADY_USED");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const teacher = await createTeacher({ name, email, passwordHash, teacherType });
  const token = createAccessToken(teacher);

  return { teacher: sanitizeTeacher(teacher), token };
}

export async function loginTeacher({ email, password }) {
  const teacher = await findTeacherByEmail(email);
  if (!teacher) {
    throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  const passwordMatches = await bcrypt.compare(password, teacher.passwordHash);
  if (!passwordMatches) {
    throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  const token = createAccessToken(teacher);
  return { teacher: sanitizeTeacher(teacher), token };
}

export async function findTeacherForAudit(email) {
  return findTeacherByEmail(email);
}

function sanitizeTeacher(teacher) {
  return {
    id: teacher.id,
    name: teacher.name,
    email: teacher.email,
    teacherType: teacher.teacherType,
    createdAt: teacher.createdAt,
  };
}
