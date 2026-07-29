"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSubject, updateSubject } from "@/actions/subject";

export default function SubjectFormDialog({ 
  subject, 
  trigger 
}: { 
  subject?: any, 
  trigger: React.ReactElement 
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    name: subject?.name || "",
    section: subject?.section || "1",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (subject?._id) {
        await updateSubject(subject._id.toString(), formData);
        setOpen(false);
      } else {
        const res = await createSubject(formData);
        if (res.error) {
          setError(res.error);
        } else {
          setOpen(false);
          setFormData({ name: "", section: "1" });
        }
      }
    } catch (error) {
      setError("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{subject ? "Edit Subject" : "Add Subject"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Subject Name</Label>
            <Input 
              required 
              placeholder="e.g. Mathematics" 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <Label>Section</Label>
            <Input 
              required 
              placeholder="e.g. 1" 
              value={formData.section} 
              onChange={e => setFormData({...formData, section: e.target.value})} 
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90">
              {loading ? "Saving..." : "Save Subject"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
