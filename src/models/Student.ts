import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStudent extends Document {
  name: string;
  enrollmentId: string;
  section: string;
  group?: string;
  attendanceType: "Theory" | "Lab";
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema: Schema<IStudent> = new Schema(
  {
    name: { type: String, required: true },
    enrollmentId: { type: String, required: true, unique: true },
    section: { type: String, required: true },
    group: { type: String },
    attendanceType: { type: String, enum: ["Theory", "Lab"], required: true },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

const Student: Model<IStudent> =
  mongoose.models.Student || mongoose.model<IStudent>("Student", StudentSchema);

export default Student;
