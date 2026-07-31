"use server";

import connectToDatabase from "@/lib/db";
import AttendanceSession from "@/models/AttendanceSession";
import Attendance from "@/models/Attendance";
import Student from "@/models/Student";
import { revalidatePath } from "next/cache";

export async function createSession(data: { date: Date, subject: string, topic: string, section: string, group?: string, attendanceType: "Theory" | "Lab", classType: "Single" | "Double" }) {
  await connectToDatabase();
  
  // Duplicate check
  const startOfDay = new Date(data.date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(data.date);
  endOfDay.setHours(23, 59, 59, 999);

  const existingSession = await AttendanceSession.findOne({
    date: {
      $gte: startOfDay,
      $lte: endOfDay
    },
    section: data.section,
    group: data.group,
    subject: data.subject,
    attendanceType: data.attendanceType
  });

  if (existingSession) {
    return { duplicateId: existingSession._id.toString() };
  }

  const classCount = data.classType === "Double" ? 2 : 1;

  const newSession = await AttendanceSession.create({
    ...data,
    classCount
  });

  const studentQuery: any = { section: data.section, isActive: true };
  if (data.attendanceType === "Lab" && data.group) {
    studentQuery.group = data.group;
  }
  const students = await Student.find(studentQuery);
  const attendanceDocs = students.map(student => ({
    studentId: student._id,
    sessionId: newSession._id,
    present: true
  }));

  if (attendanceDocs.length > 0) {
    await Attendance.insertMany(attendanceDocs);
  }

  revalidatePath("/attendance");
  return { sessionId: newSession._id.toString() };
}

export async function getSessions(search?: string, date?: string, section?: string) {
  await connectToDatabase();

  const query: any = {};
  if (search) {
    query.$or = [
      { subject: { $regex: search, $options: "i" } },
      { topic: { $regex: search, $options: "i" } }
    ];
  }
  
  if (date) {
    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);
    query.date = { $gte: startOfDay, $lte: endOfDay };
  }

  if (section) {
    query.section = section;
  }

  const sessions = await AttendanceSession.find(query).sort({ date: -1 }).lean();
  return JSON.parse(JSON.stringify(sessions));
}

export async function getSessionDetails(sessionId: string) {
  await connectToDatabase();
  const session = await AttendanceSession.findById(sessionId).lean();
  if (!session) return null;

  const attendanceRecords = await Attendance.find({ sessionId })
    .populate("studentId", "name enrollmentId section")
    .lean();

  return {
    session: JSON.parse(JSON.stringify(session)),
    records: JSON.parse(JSON.stringify(attendanceRecords))
  };
}

export async function updateAttendance(sessionId: string, attendanceData: { recordId: string, present: boolean }[]) {
  await connectToDatabase();
  
  const bulkOps = attendanceData.map(data => ({
    updateOne: {
      filter: { _id: data.recordId },
      update: { present: data.present }
    }
  }));

  if (bulkOps.length > 0) {
    await Attendance.bulkWrite(bulkOps);
  }

  revalidatePath(`/attendance/${sessionId}`);
  revalidatePath("/reports");
  revalidatePath("/");
  return { success: true };
}

export async function deleteSession(sessionId: string) {
  await connectToDatabase();
  await AttendanceSession.findByIdAndDelete(sessionId);
  await Attendance.deleteMany({ sessionId });
  revalidatePath("/attendance");
  revalidatePath("/reports");
  revalidatePath("/");
  return { success: true };
}
