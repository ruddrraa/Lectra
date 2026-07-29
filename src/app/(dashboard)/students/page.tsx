import { getStudents } from "@/actions/student";
import { getSections } from "@/actions/reports";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, FileSpreadsheet, Plus } from "lucide-react";
import StudentFormDialog from "@/components/StudentFormDialog";
import DeleteStudentButton from "@/components/DeleteStudentButton";
import DeleteAllButton from "@/components/DeleteAllButton";
import SearchInput from "@/components/SearchInput";
import SectionFilter from "@/components/SectionFilter";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string, section?: string }> }) {
  const { q, section } = await searchParams;
  const students = await getStudents(q, section);
  const sections = await getSections();

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Students</h1>
          <p className="text-slate-500 mt-1">Manage your students and their details.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <SearchInput placeholder="Search name or ID..." />
          <SectionFilter sections={sections} />
          <div className="flex gap-2">
            <Button render={<Link href="/students/import" />} variant="outline" className="flex gap-2 bg-white/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all">
              <FileSpreadsheet className="w-4 h-4" />
              Import
            </Button>
            <StudentFormDialog 
              trigger={
                <Button className="bg-primary hover:bg-primary/90 flex gap-2 shadow-sm hover:shadow-md transition-all">
                  <Plus className="w-4 h-4" />
                  Add Student
                </Button>
              } 
            />
            <DeleteAllButton />
          </div>
        </div>
      </div>

      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden glass">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/90 backdrop-blur-md">
              <TableRow>
                <TableHead className="font-semibold text-slate-700">Name</TableHead>
                <TableHead className="font-semibold text-slate-700">Enrollment ID</TableHead>
                <TableHead className="font-semibold text-slate-700">Section</TableHead>
                <TableHead className="font-semibold text-slate-700">Type</TableHead>
                <TableHead className="text-right font-semibold text-slate-700">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-slate-500 bg-slate-50/30">
                    No students found. Add a student or import from Excel.
                  </TableCell>
                </TableRow>
              ) : (
                students.map((student: any) => (
                  <TableRow key={student._id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="font-medium text-slate-900">{student.name}</TableCell>
                    <TableCell className="text-slate-600">{student.enrollmentId}</TableCell>
                    <TableCell className="text-slate-600">{student.section}</TableCell>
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
                      <DeleteStudentButton id={student._id.toString()} />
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
