"use server";

import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import AttendanceSession from "@/models/AttendanceSession";
import Attendance from "@/models/Attendance";

export async function getDashboardStats(dateStr?: string, search?: string, section?: string) {
  await connectToDatabase();

  const studentQuery = section ? { isActive: true, section } : { isActive: true };
  const sessionQuery = section ? { section } : {};

  const totalStudents = await Student.countDocuments(studentQuery);
  
  const sessions = await AttendanceSession.find(sessionQuery);
  const totalClasses = sessions.reduce((acc, s) => acc + s.classCount, 0);

  const sessionIds = sessions.map(s => s._id);
  
  const totalAttendances = await Attendance.countDocuments({ sessionId: { $in: sessionIds } });
  const presentAttendances = await Attendance.countDocuments({ sessionId: { $in: sessionIds }, present: true });
  
  const overallAttendance = totalAttendances > 0 
    ? Math.round((presentAttendances / totalAttendances) * 100) 
    : 0;

  let targetDate = new Date();
  if (dateStr) {
    targetDate = new Date(dateStr);
  }
  
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  const query: any = { ...sessionQuery };
  if (search) {
    query.$or = [
      { subject: { $regex: search, $options: "i" } },
      { topic: { $regex: search, $options: "i" } }
    ];
  }

  const todaysSessions = await AttendanceSession.find({
    ...query,
    date: { $gte: startOfDay, $lte: endOfDay }
  }).sort({ date: -1 });

  const recentSessions = await AttendanceSession.find(query)
    .sort({ date: 1 })
    .limit(10)
    .lean();

  const chartData = [];
  for (const session of recentSessions) {
    const presents = await Attendance.countDocuments({ sessionId: session._id, present: true });
    const total = await Attendance.countDocuments({ sessionId: session._id });
    chartData.push({
      name: new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      attendance: total > 0 ? Math.round((presents / total) * 100) : 0,
    });
  }

  const finalChartData = chartData.length > 0 ? chartData : [
    { name: "Mon", attendance: 85 },
    { name: "Tue", attendance: 90 },
    { name: "Wed", attendance: 88 },
    { name: "Thu", attendance: 92 },
    { name: "Fri", attendance: 95 },
  ];

  return {
    totalStudents,
    totalClasses,
    overallAttendance,
    todaysSessions: JSON.parse(JSON.stringify(todaysSessions)),
    chartData: finalChartData
  };
}
