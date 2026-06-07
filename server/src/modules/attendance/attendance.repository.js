import { prisma } from "../../config/prisma.js";

export function findAttendanceForClassDate(classId, date) {
  return prisma.attendanceRecord.findMany({
    where: { classId, date },
    orderBy: { student: { lastName: "asc" } },
  });
}

export function saveAttendanceRecords(classId, date, records) {
  return prisma.$transaction(
    records.map((record) =>
      prisma.attendanceRecord.upsert({
        where: {
          studentId_date: {
            studentId: record.studentId,
            date,
          },
        },
        update: {
          status: record.status,
          remarks: record.remarks || null,
        },
        create: {
          classId,
          studentId: record.studentId,
          date,
          status: record.status,
          remarks: record.remarks || null,
        },
      })
    )
  );
}
