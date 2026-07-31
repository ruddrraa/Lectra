"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createSession } from "@/actions/attendance";
import { toast } from "sonner";

export default function SessionFormDialog({ trigger, subjects = [] }: { trigger: React.ReactElement, subjects?: any[] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  
  const [formData, setFormData] = useState<{
    date: string,
    subjectId: string,
    topic: string,
    group: string,
    attendanceType: "Theory" | "Lab",
    classType: "Single" | "Double"
  }>({
    date: new Date().toISOString().split('T')[0],
    subjectId: "",
    topic: "",
    group: "",
    attendanceType: "Theory",
    classType: "Single"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subjectId) {
      toast.error("Please select a subject and section.");
      return;
    }
    
    setLoading(true);
    
    const selectedSubject = subjects.find(s => s._id === formData.subjectId);
    
    try {
      const res = await createSession({
        date: new Date(formData.date),
        subject: selectedSubject.name,
        section: selectedSubject.section,
        topic: formData.topic,
        group: formData.group,
        attendanceType: formData.attendanceType,
        classType: formData.classType
      });

      if (res.duplicateId) {
        if (confirm("A session already exists for this date, subject, section, and type. Would you like to edit it instead?")) {
          router.push(`/attendance/${res.duplicateId}`);
          setOpen(false);
        }
      } else if (res.sessionId) {
        toast.success("Session created successfully");
        router.push(`/attendance/${res.sessionId}`);
        setOpen(false);
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Start New Session</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Date</Label>
            <Input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Subject & Section</Label>
            <Select value={formData.subjectId} onValueChange={(v) => setFormData({...formData, subjectId: v || ""})}>
              <SelectTrigger>
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.length === 0 ? (
                  <SelectItem value="none" disabled>No subjects available. Add one in Subjects tab.</SelectItem>
                ) : (
                  subjects.map((sub: any) => (
                    <SelectItem key={sub._id} value={sub._id}>
                      {sub.name} (Section: {sub.section})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Topic Discussed</Label>
            <Input placeholder="Optional" value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={formData.attendanceType} onValueChange={(v) => setFormData({...formData, attendanceType: v as "Theory" | "Lab"})}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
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
            <div className="space-y-2">
              <Label>Class Duration</Label>
              <Select value={formData.classType} onValueChange={(v) => setFormData({...formData, classType: v as "Single" | "Double"})}>
                <SelectTrigger>
                  <SelectValue placeholder="Duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Single">Single Class</SelectItem>
                  <SelectItem value="Double">Double Class</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading} className="bg-[#1e8449] hover:bg-[#145a32] w-full">
              {loading ? "Starting..." : "Start Marking Attendance"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
