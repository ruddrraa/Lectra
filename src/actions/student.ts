"use server";

import connectToDatabase from "@/lib/db";
import Student from "@/models/Student";
import AttendanceSession from "@/models/AttendanceSession";
import Attendance from "@/models/Attendance";
import { revalidatePath } from "next/cache";
import * as xlsx from "xlsx";

export async function getStudents(search?: string, section?: string, attendanceType?: string, group?: string) {
  await connectToDatabase();

  const query: any = { isActive: true };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { enrollmentId: { $regex: search, $options: "i" } }
    ];
  }
  if (section) {
    query.section = section;
  }
  if (attendanceType === "Lab" && group) {
    query.group = group;
  } else if (!attendanceType && group) {
    query.group = group;
  }

  const students = await Student.find(query).sort({ enrollmentId: 1 }).lean();
  return JSON.parse(JSON.stringify(students));
}

export async function createStudent(data: { name: string, enrollmentId: string, section: string, attendanceType: "Theory" | "Lab" }) {
  await connectToDatabase();
  const existing = await Student.findOne({ enrollmentId: data.enrollmentId });
  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      existing.name = data.name;
      existing.section = data.section;
      existing.attendanceType = data.attendanceType;
      await existing.save();
      revalidatePath("/students");
      return { success: true };
    }
    return { error: "Student with this Enrollment ID already exists." };
  }
  
  await Student.create(data);
  revalidatePath("/students");
  return { success: true };
}

export async function updateStudent(id: string, data: any) {
  await connectToDatabase();
  await Student.findByIdAndUpdate(id, data);
  revalidatePath("/students");
  return { success: true };
}

export async function deleteStudent(id: string) {
  await connectToDatabase();
  await Student.findByIdAndUpdate(id, { isActive: false });
  revalidatePath("/students");
  return { success: true };
}

export async function deleteAllData() {
  await connectToDatabase();
  await Student.deleteMany({});
  await AttendanceSession.deleteMany({});
  await Attendance.deleteMany({});
  revalidatePath("/");
  revalidatePath("/students");
  revalidatePath("/attendance");
  revalidatePath("/reports");
  return { success: true };
}

export async function previewExcelImport(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) return { error: "No file provided" };

  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const workbook = xlsx.read(buffer, { type: "buffer", cellDates: true });
    
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    
    const rawData = xlsx.utils.sheet_to_json<any>(sheet, { header: 1 });
    
    let section = "1";
    let subject = "";
    
    for (let i = 0; i < Math.min(15, rawData.length); i++) {
      const row = rawData[i];
      if (Array.isArray(row)) {
        for (const cell of row) {
          if (typeof cell === 'string') {
            const lower = cell.toLowerCase();
            if (lower.startsWith("section:")) section = cell.split(":")[1]?.trim() || "1";
            else if (lower.startsWith("subject:")) subject = cell.split(":")[1]?.trim() || "";
          }
        }
      }
    }

    let headerRowIdx = -1;
    let nameIdx = -1;
    let enrIdx = -1;
    let secIdx = -1;
    let groupIdx = -1;
    let typeIdx = -1;

    for (let i = 0; i < Math.min(20, rawData.length); i++) {
      const row = rawData[i];
      if (Array.isArray(row)) {
        for (let j = 0; j < row.length; j++) {
          const cell = String(row[j] || "").toLowerCase().trim();
          if (cell === "name" || cell === "student name") nameIdx = j;
          if (cell === "enrolment id" || cell === "enrollment id" || cell === "roll no" || cell === "id") enrIdx = j;
          if (cell === "section") secIdx = j;
          if (cell === "group") groupIdx = j;
          if (cell === "theory/lab" || cell === "type") typeIdx = j;
        }
        if (nameIdx !== -1 && enrIdx !== -1) {
          headerRowIdx = i;
          break;
        }
      }
    }

    if (headerRowIdx === -1) return { error: "Could not find 'NAME' and 'Enrolment ID' columns." };

    // Find historical sessions in columns after Total
    const historicalSessions = [];
    let startCol = enrIdx + 1;
    for (let j = startCol; j < rawData[headerRowIdx].length; j++) {
       if (String(rawData[headerRowIdx][j]).toLowerCase() === "total") {
          startCol = j + 1;
          break;
       }
    }
    
    const maxCols = Math.max(...rawData.slice(0, headerRowIdx).map(r => r.length));
    for (let c = startCol; c < maxCols; c++) {
      let dateVal = rawData[1]?.[c];
      let topicVal = rawData[4]?.[c] || "";
      if (dateVal) {
        let parsedDate: Date | null = null;
        if (dateVal instanceof Date) {
          parsedDate = dateVal;
        } else if (typeof dateVal === 'string') {
          const parts = dateVal.split('-');
          if (parts.length === 3) parsedDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
          else parsedDate = new Date(dateVal);
        } else if (typeof dateVal === 'number') {
          parsedDate = new Date((dateVal - (25567 + 1)) * 86400 * 1000);
        }
        
        if (parsedDate && !isNaN(parsedDate.getTime())) {
          historicalSessions.push({
            colIndex: c,
            date: parsedDate.toISOString(),
            topic: topicVal
          });
        }
      }
    }

    await connectToDatabase();
    const existingStudents = await Student.find().select("enrollmentId").lean();
    const existingIds = new Set(existingStudents.map(s => s.enrollmentId));

    let newCount = 0;
    let updateCount = 0;
    const duplicateIds = new Set<string>();
    const validRecords = [];

    for (let i = headerRowIdx + 1; i < rawData.length; i++) {
      const row = rawData[i];
      if (!Array.isArray(row) || row.length === 0) continue;

      const nameRaw = row[nameIdx];
      const enrRaw = row[enrIdx];
      
      if (!nameRaw || !enrRaw) continue;

      const name = String(nameRaw).trim();
      const id = String(enrRaw).trim();
      const currentSection = secIdx !== -1 && row[secIdx] ? String(row[secIdx]).trim() : section;
      const currentGroup = groupIdx !== -1 && row[groupIdx] ? String(row[groupIdx]).trim() : undefined;
      const type = typeIdx !== -1 && row[typeIdx] ? String(row[typeIdx]).trim() : "Theory";

      if (duplicateIds.has(id)) continue;
      duplicateIds.add(id);

      const attendanceMarks: Record<string, boolean> = {};
      historicalSessions.forEach(session => {
        const val = String(row[session.colIndex]).trim().toLowerCase();
        attendanceMarks[session.colIndex] = ["1", "p", "present", "true", "yes", "y"].includes(val);
      });

      validRecords.push({ 
        enrollmentId: id, 
        name, 
        section: currentSection, 
        group: currentGroup,
        attendanceType: type, 
        subject,
        attendanceMarks
      });

      if (existingIds.has(id)) updateCount++;
      else newCount++;
    }

    return {
      success: true,
      preview: {
        totalRows: validRecords.length,
        newStudents: newCount,
        existingToUpdate: updateCount,
        validRecords,
        historicalSessions,
        metadata: { subject, section }
      }
    };
  } catch (error) {
    return { error: "Failed to parse Excel file." };
  }
}

export async function commitExcelImport(data: any) {
  const { validRecords: records, historicalSessions, metadata } = data;
  await connectToDatabase();
  
  const studentMap = new Map();

  for (const record of records) {
    const student = await Student.findOneAndUpdate(
      { enrollmentId: record.enrollmentId },
      { 
        name: record.name, 
        section: record.section, 
        group: record.group,
        attendanceType: record.attendanceType,
        isActive: true 
      },
      { upsert: true, new: true }
    );
    studentMap.set(record.enrollmentId, student._id);
  }

  if (historicalSessions && historicalSessions.length > 0) {
    for (const sessionInfo of historicalSessions) {
      const targetDate = new Date(sessionInfo.date);
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);

      let session = await AttendanceSession.findOne({
        date: { $gte: startOfDay, $lte: endOfDay },
        section: metadata.section,
        subject: metadata.subject,
        topic: sessionInfo.topic,
        attendanceType: "Theory"
      });

      if (!session) {
        session = await AttendanceSession.create({
          date: targetDate,
          subject: metadata.subject || "Subject",
          topic: sessionInfo.topic || "Topic",
          section: metadata.section || "1",
          attendanceType: "Theory",
          classType: "Single",
          classCount: 1
        });
      }

      const attendanceDocs = [];
      for (const record of records) {
        const studentId = studentMap.get(record.enrollmentId);
        const present = record.attendanceMarks?.[sessionInfo.colIndex] || false;
        
        const existing = await Attendance.findOne({ studentId, sessionId: session._id });
        if (existing) {
          existing.present = present;
          await existing.save();
        } else {
          attendanceDocs.push({
            studentId,
            sessionId: session._id,
            present
          });
        }
      }
      
      if (attendanceDocs.length > 0) {
        await Attendance.insertMany(attendanceDocs);
      }
    }
  }
  
  revalidatePath("/");
  revalidatePath("/students");
  revalidatePath("/attendance");
  revalidatePath("/reports");
  return { success: true };
}

export async function deleteStudentsBatch(studentIds: string[]) {
  await connectToDatabase();
  
  await Student.deleteMany({ _id: { $in: studentIds } });
  await Attendance.deleteMany({ studentId: { $in: studentIds } });
  
  revalidatePath("/students");
  revalidatePath("/reports");
  revalidatePath("/");
  
  return { success: true };
}
