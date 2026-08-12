import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import AttendanceSession from "@/models/AttendanceSession";
import Attendance from "@/models/Attendance";
import ExcelJS from "exceljs";

export async function GET(req: NextRequest) {
  const section = req.nextUrl.searchParams.get("section");
  const type = req.nextUrl.searchParams.get("type");
  const group = req.nextUrl.searchParams.get("group");
  
  if (!section) {
    return NextResponse.json({ error: "Section is required" }, { status: 400 });
  }

  await connectToDatabase();

  const studentQuery: any = { section, isActive: true };
  if (type === "Lab" && group) {
    studentQuery.group = group;
  } else if (!type && group) {
    studentQuery.group = group;
  }

  const sessionQuery: any = { section };
  if (type) sessionQuery.attendanceType = type;
  if (group) sessionQuery.group = group;

  const students = await Student.find(studentQuery).sort({ enrollmentId: 1 }).lean();
  const sessions = await AttendanceSession.find(sessionQuery).sort({ date: 1 }).lean();
  const attendances = await Attendance.find({ 
    sessionId: { $in: sessions.map(s => s._id) } 
  }).lean();

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Attendance");

  worksheet.mergeCells("A1", "H1");
  worksheet.getCell("A1").value = `School Name: School of Science and Technology`;
  
  worksheet.mergeCells("A2", "H2");
  worksheet.getCell("A2").value = `Department Name: CSE`;
  
  worksheet.mergeCells("A3", "H3");
  worksheet.getCell("A3").value = `Program: Bachelor of Technology (Computer Science & Engineering)`;

  worksheet.mergeCells("A4", "H4");
  worksheet.getCell("A4").value = `Section: ${section}`;

  worksheet.addRow([]);

  const isLab = type === "Lab";
  const headerRow = ["Sl. No.", "NAME", "Enrolment ID"];
  if (isLab) {
    headerRow.push("Group");
  }
  headerRow.push("Total");

  sessions.forEach(s => {
    headerRow.push(new Date(s.date).toLocaleDateString('en-GB'));
  });
  
  const header = worksheet.addRow(headerRow);
  header.font = { bold: true };

  students.forEach((student, idx) => {
    let totalClasses = 0;
    let presentClasses = 0;

    const rowData: any[] = [
      idx + 1,
      student.name,
      student.enrollmentId
    ];

    if (isLab) {
      rowData.push(student.group || "");
    }

    const attendanceMarks: number[] = [];

    sessions.forEach(session => {
      const record = attendances.find(a => 
        a.sessionId.toString() === session._id.toString() && 
        a.studentId.toString() === student._id.toString()
      );
      
      if (record) {
        totalClasses += session.classCount;
        if (record.present) {
          presentClasses += session.classCount;
          attendanceMarks.push(session.classCount);
        } else {
          attendanceMarks.push(0);
        }
      } else {
        attendanceMarks.push(0);
      }
    });

    rowData.push(presentClasses);
    rowData.push(...attendanceMarks);

    worksheet.addRow(rowData);
  });

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Disposition": `attachment; filename="Attendance_Section_${section}.xlsx"`,
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }
  });
}
