import { prisma } from "../../config/prisma.js";

export async function writeAuditLog({ teacherId, action, entityType, entityId, description, req }) {
  if (!teacherId || !action) return null;

  return prisma.auditLog.create({
    data: {
      teacherId,
      action,
      entityType,
      entityId,
      description,
      ipAddress: req?.ip,
      userAgent: req?.headers?.["user-agent"],
    },
  });
}
