import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAttendanceSession extends Document {
  date: Date;
  subject: string;
  topic: string;
  section: string;
  attendanceType: "Theory" | "Lab";
  classType: "Single" | "Double";
  classCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSessionSchema: Schema<IAttendanceSession> = new Schema(
  {
    date: { type: Date, required: true },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    section: { type: String, required: true },
    attendanceType: { type: String, enum: ["Theory", "Lab"], required: true },
    classType: { type: String, enum: ["Single", "Double"], required: true },
    classCount: { type: Number, required: true }, // 1 or 2
  },
  {
    timestamps: true,
  }
);

// Create a compound index to enforce unique sessions based on date, section, subject, and attendanceType
AttendanceSessionSchema.index(
  { date: 1, section: 1, subject: 1, attendanceType: 1 },
  { unique: true }
);

const AttendanceSession: Model<IAttendanceSession> =
  mongoose.models.AttendanceSession ||
  mongoose.model<IAttendanceSession>("AttendanceSession", AttendanceSessionSchema);

export default AttendanceSession;
