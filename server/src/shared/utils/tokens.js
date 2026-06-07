import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

export function createAccessToken(teacher) {
  return jwt.sign(
    { id: teacher.id, email: teacher.email, name: teacher.name, teacherType: teacher.teacherType },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}
