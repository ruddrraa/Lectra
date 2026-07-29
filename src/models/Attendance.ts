import mongoose, { Schema, Document, Model } from "mongoose";
import { IStudent } from "./Student";
import { IAttendanceSession } from "./AttendanceSession";

export interface IAttendance extends Document {
  studentId: mongoose.Types.ObjectId | IStudent;
  sessionId: mongoose.Types.ObjectId | IAttendanceSession;
  present: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema: Schema<IAttendance> = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    sessionId: { type: Schema.Types.ObjectId, ref: "AttendanceSession", required: true },
    present: { type: Boolean, required: true, default: true },
  },
  {
    timestamps: true,
  }
);

// A student can only have one attendance record per session
AttendanceSchema.index({ studentId: 1, sessionId: 1 }, { unique: true });

const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);

export default Attendance;
