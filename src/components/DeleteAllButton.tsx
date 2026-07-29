"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, AlertTriangle } from "lucide-react";
import { 
  Dialog, 
  DialogTrigger, 
  DialogContent, 
  DialogTitle, 
  DialogDescription,
  DialogHeader,
  DialogFooter
} from "@/components/ui/dialog";
import { deleteAllData } from "@/actions/student";

export default function DeleteAllButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    await deleteAllData();
    setLoading(false);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger 
        render={<Button variant="destructive" className="flex gap-2 bg-red-600 text-white hover:bg-red-700 shadow-sm transition-all hover:shadow-md" />}
      >
        <Trash2 className="w-4 h-4" />
        <span className="text-white">Delete All</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="flex flex-col gap-4 text-center items-center py-4">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-2 mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight text-slate-900 text-center">
            Are you absolutely sure?
          </DialogTitle>
          <DialogDescription className="text-slate-500 text-base text-center">
            This action cannot be undone. This will permanently delete <strong>all students, all attendance sessions, and all attendance records</strong>.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-4 bg-transparent border-0">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading} className="shadow-sm hover:bg-slate-100">
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading} className="bg-red-600 text-white hover:bg-red-700 shadow-md">
            {loading ? "Deleting..." : "Yes, Delete Everything"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
