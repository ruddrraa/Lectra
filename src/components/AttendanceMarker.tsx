"use client";

import { useState } from "react";
import { updateAttendance } from "@/actions/attendance";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, X, Save } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function AttendanceMarker({ sessionId, initialRecords }: { sessionId: string, initialRecords: any[] }) {
  const sorted = [...initialRecords].sort((a, b) => {
    return String(a.studentId?.enrollmentId).localeCompare(String(b.studentId?.enrollmentId));
  });

  const [records, setRecords] = useState(sorted);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const toggleAttendance = (recordId: string, present: boolean) => {
    setRecords(records.map(r => r._id === recordId ? { ...r, present } : r));
  };

  const markAll = (present: boolean) => {
    setRecords(records.map(r => ({ ...r, present })));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const dataToSave = records.map(r => ({ recordId: r._id, present: r.present }));
      await updateAttendance(sessionId, dataToSave);
      router.push("/attendance");
    } catch (error) {
      alert("Failed to save attendance.");
    } finally {
      setLoading(false);
    }
  };

  const presentCount = records.filter(r => r.present).length;
  const absentCount = records.length - presentCount;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-xl border shadow-sm gap-4">
        <div className="flex flex-wrap gap-4 justify-center">
          <div className="text-sm whitespace-nowrap">
            <span className="font-semibold text-gray-700">Total:</span> {records.length}
          </div>
          <div className="text-sm whitespace-nowrap">
            <span className="font-semibold text-green-700">Present:</span> {presentCount}
          </div>
          <div className="text-sm whitespace-nowrap">
            <span className="font-semibold text-red-700">Absent:</span> {absentCount}
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => markAll(true)}>Mark All Present</Button>
          <Button variant="outline" size="sm" onClick={() => markAll(false)}>Mark All Absent</Button>
          <Button size="sm" onClick={handleSave} disabled={loading} className="bg-[#1e8449] hover:bg-[#145a32]">
            <Save className="w-4 h-4 mr-2" />
            {loading ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <Card className="border-0 shadow-sm rounded-xl overflow-hidden">
        <CardContent className="p-0 overflow-x-auto w-full">
          <Table className="min-w-full">
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="w-[100px] font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Enrollment ID</TableHead>
                <TableHead className="font-semibold">Student Name</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                    No active students found in this section.
                  </TableCell>
                </TableRow>
              ) : (
                records.map((record) => (
                  <TableRow 
                    key={record._id} 
                    className={`cursor-pointer transition-colors ${record.present ? 'bg-green-50/30' : 'bg-red-50/30'}`}
                    onClick={() => toggleAttendance(record._id, !record.present)}
                  >
                    <TableCell>
                      <button
                        className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
                          record.present ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {record.present ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </button>
                    </TableCell>
                    <TableCell className="font-medium text-gray-700">
                      {record.studentId?.enrollmentId}
                    </TableCell>
                    <TableCell className="text-gray-900">
                      {record.studentId?.name}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
