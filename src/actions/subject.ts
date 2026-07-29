"use server";

import connectToDatabase from "@/lib/db";
import Subject from "@/models/Subject";
import { revalidatePath } from "next/cache";

export async function getSubjects(query?: string) {
  await connectToDatabase();
  const filter = { isActive: true, ...(query ? { name: new RegExp(query, "i") } : {}) };
  const subjects = await Subject.find(filter).sort({ name: 1, section: 1 }).lean();
  return JSON.parse(JSON.stringify(subjects));
}

export async function createSubject(data: { name: string, section: string }) {
  await connectToDatabase();
  const existing = await Subject.findOne({ name: data.name, section: data.section });
  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
      revalidatePath("/subjects");
      return { success: true };
    }
    return { error: "Subject for this section already exists." };
  }
  
  await Subject.create(data);
  revalidatePath("/subjects");
  return { success: true };
}

export async function updateSubject(id: string, data: any) {
  await connectToDatabase();
  await Subject.findByIdAndUpdate(id, data);
  revalidatePath("/subjects");
  return { success: true };
}

export async function deleteSubject(id: string) {
  await connectToDatabase();
  await Subject.findByIdAndUpdate(id, { isActive: false });
  revalidatePath("/subjects");
  return { success: true };
}
