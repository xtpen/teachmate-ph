import { prisma } from "../../config/prisma.js";

export async function getDashboardSummary(teacher) {
  const classes = await prisma.class.findMany({
    where: { teacherId: teacher.id },
    select: {
      id: true,
      students: { select: { id: true } },
    },
  });

  const classIds = classes.map((classRecord) => classRecord.id);
  const studentCount = classes.reduce((total, classRecord) => total + classRecord.students.length, 0);
  const today = startOfTodayUtc();

  const attendanceRecords = classIds.length
    ? await prisma.attendanceRecord.findMany({
        where: { classId: { in: classIds }, date: today },
        select: { status: true },
      })
    : [];

  const presentCount = attendanceRecords.filter((record) => record.status === "PRESENT" || record.status === "EXCUSED").length;
  const absentLateToday = attendanceRecords.filter((record) => record.status === "ABSENT" || record.status === "LATE").length;
  const attendanceRate = attendanceRecords.length > 0 ? Math.round((presentCount / attendanceRecords.length) * 100) : null;

  return {
    totalClasses: classes.length,
    totalStudents: studentCount,
    attendanceRate,
    absentLateToday,
    attendanceMarkedToday: attendanceRecords.length,
    teacherType: teacher.teacherType,
  };
}

function startOfTodayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}
