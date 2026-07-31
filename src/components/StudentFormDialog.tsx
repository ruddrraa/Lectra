"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createStudent, updateStudent } from "@/actions/student";
import { toast } from "sonner";

export default function StudentFormDialog({ student, trigger }: { student?: any, trigger: React.ReactElement }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: student?.name || "",
    enrollmentId: student?.enrollmentId || "",
    section: student?.section || "",
    group: student?.group || "",
    attendanceType: student?.attendanceType || "Theory"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (student) {
        await updateStudent(student._id, formData);
        toast.success("Student updated successfully");
      } else {
        const res = await createStudent(formData);
        if (res.error) {
          toast.error(res.error);
          setLoading(false);
          return;
        }
        toast.success("Student added successfully");
      }
      setOpen(false);
    } catch (error) {
      toast.error("An error occurred while saving");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{student ? "Edit Student" : "Add Student"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Enrollment ID</Label>
            <Input required disabled={!!student} value={formData.enrollmentId} onChange={e => setFormData({...formData, enrollmentId: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Section</Label>
            <Input required value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={formData.attendanceType} onValueChange={(v) => { if (v) setFormData({...formData, attendanceType: v as "Theory" | "Lab"}) }}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Theory">Theory</SelectItem>
                <SelectItem value="Lab">Lab</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {formData.attendanceType === "Lab" && (
            <div className="space-y-2">
              <Label>Group (Optional)</Label>
              <Input placeholder="e.g. A, B, 1, 2" value={formData.group} onChange={e => setFormData({...formData, group: e.target.value})} />
            </div>
          )}
          <DialogFooter>
            <Button type="submit" disabled={loading} className="bg-[#1e8449] hover:bg-[#145a32]">
              {loading ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
