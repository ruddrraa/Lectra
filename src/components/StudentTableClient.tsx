"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import StudentFormDialog from "@/components/StudentFormDialog";
import DeleteStudentButton from "@/components/DeleteStudentButton";
import { deleteStudentsBatch } from "@/actions/student";
import { toast } from "sonner";

export default function StudentTableClient({ students }: { students: any[] }) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(students.map(s => s._id.toString())));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    const newSet = new Set(selectedIds);
    if (checked) {
      newSet.add(id);
    } else {
      newSet.delete(id);
    }
    setSelectedIds(newSet);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selectedIds.size} student(s) and their attendance records? This action cannot be undone.`)) {
      setDeleting(true);
      try {
        const idsArray = Array.from(selectedIds);
        const res = await deleteStudentsBatch(idsArray);
        if (res.success) {
          toast.success(`${idsArray.length} student(s) deleted successfully.`);
          setSelectedIds(new Set()); // Reset selection
        }
      } catch (err) {
        toast.error("Failed to delete students.");
      } finally {
        setDeleting(false);
      }
    }
  };

  const allSelected = students.length > 0 && selectedIds.size === students.length;
  const isIndeterminate = selectedIds.size > 0 && selectedIds.size < students.length;

  return (
    <div className="space-y-4">
      {selectedIds.size > 0 && (
        <div className="flex justify-between items-center bg-blue-50 border border-blue-100 rounded-lg p-3 px-4 shadow-sm animate-in fade-in slide-in-from-top-2">
          <span className="text-blue-700 font-medium">{selectedIds.size} student(s) selected</span>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={handleBulkDelete}
            disabled={deleting}
            className="bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all"
          >
            {deleting ? "Deleting..." : (
              <>
                <Trash2 className="w-4 h-4 mr-2" />
                Bulk Delete
              </>
            )}
          </Button>
        </div>
      )}
      
      <div className="overflow-x-auto w-full">
        <Table className="min-w-full">
          <TableHeader className="bg-slate-50/90 backdrop-blur-md">
            <TableRow>
              <TableHead className="w-[50px] text-center">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 cursor-pointer accent-primary"
                  checked={allSelected}
                  ref={input => {
                    if (input) input.indeterminate = isIndeterminate;
                  }}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                />
              </TableHead>
              <TableHead className="font-semibold whitespace-nowrap text-slate-700">Name</TableHead>
              <TableHead className="font-semibold whitespace-nowrap text-slate-700">Enrollment ID</TableHead>
              <TableHead className="font-semibold whitespace-nowrap text-slate-700">Section / Group</TableHead>
              <TableHead className="font-semibold whitespace-nowrap text-slate-700">Type</TableHead>
              <TableHead className="text-right font-semibold whitespace-nowrap text-slate-700">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-500 bg-slate-50/30">
                  No students found matching your criteria.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student: any) => {
                const sId = student._id.toString();
                return (
                  <TableRow key={sId} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="text-center">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 cursor-pointer accent-primary"
                        checked={selectedIds.has(sId)}
                        onChange={(e) => handleSelectOne(sId, e.target.checked)}
                      />
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">{student.name}</TableCell>
                    <TableCell className="text-slate-600">{student.enrollmentId}</TableCell>
                    <TableCell className="text-slate-600">
                      {student.section} {student.group ? `(Gr ${student.group})` : ""}
                    </TableCell>
                    <TableCell>
                      <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-md text-xs font-medium border border-slate-200">
                        {student.attendanceType}
                      </span>
                    </TableCell>
                    <TableCell className="text-right flex justify-end gap-2">
                      <StudentFormDialog 
                        student={student}
                        trigger={
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors">
                            <Edit className="w-4 h-4" />
                          </Button>
                        }
                      />
                      <DeleteStudentButton id={sId} />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
