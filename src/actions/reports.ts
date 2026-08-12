"use server";

import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import AttendanceSession from "@/models/AttendanceSession";
import Attendance from "@/models/Attendance";

export async function getReportData(section: string, search?: string, startDate?: string, endDate?: string, attendanceType?: string, group?: string) {
  await connectToDatabase();

  const sessionQuery: any = { section };
  if (attendanceType) sessionQuery.attendanceType = attendanceType;
  if (group) sessionQuery.group = group;
  if (startDate || endDate) {
    sessionQuery.date = {};
    if (startDate) {
      const s = new Date(startDate);
      s.setHours(0, 0, 0, 0);
      sessionQuery.date.$gte = s;
    }
    if (endDate) {
      const e = new Date(endDate);
      e.setHours(23, 59, 59, 999);
      sessionQuery.date.$lte = e;
    }
  }

  const studentQuery: any = { section, isActive: true };
  if (search) {
    studentQuery.$or = [
      { name: { $regex: search, $options: "i" } },
      { enrollmentId: { $regex: search, $options: "i" } }
    ];
  }
  
  if (attendanceType === "Lab" && group) {
    studentQuery.group = group;
  } else if (!attendanceType && group) {
    studentQuery.group = group;
  }

  const students = await Student.find(studentQuery).sort({ enrollmentId: 1 }).lean();
  const sessions = await AttendanceSession.find(sessionQuery).sort({ date: 1 }).lean();
  const attendances = await Attendance.find({ 
    sessionId: { $in: sessions.map(s => s._id) } 
  }).lean();

  const report = students.map(student => {
    let totalClasses = 0;
    let presentClasses = 0;
    
    const sessionData = sessions.map(session => {
      const record = attendances.find(a => 
        a.sessionId.toString() === session._id.toString() && 
        a.studentId.toString() === student._id.toString()
      );
      
      if (record) {
        totalClasses += session.classCount;
        if (record.present) presentClasses += session.classCount;
      }
      
      return {
        sessionId: session._id,
        date: session.date,
        present: record ? record.present : false,
        classCount: session.classCount
      };
    });

    return {
      student: JSON.parse(JSON.stringify(student)),
      sessions: JSON.parse(JSON.stringify(sessionData)),
      totalClasses,
      presentClasses,
      percentage: totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0
    };
  });

  return {
    report,
    sessions: JSON.parse(JSON.stringify(sessions))
  };
}

export async function getSections() {
  await connectToDatabase();
  const sections = await Student.distinct("section");
  return sections;
}
