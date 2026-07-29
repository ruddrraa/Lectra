import { getSubjects } from "@/actions/subject";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import SubjectFormDialog from "@/components/SubjectFormDialog";
import DeleteSubjectButton from "@/components/DeleteSubjectButton";
import SearchInput from "@/components/SearchInput";

export const dynamic = "force-dynamic";

export default async function SubjectsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const subjects = await getSubjects(q);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Subjects</h1>
          <p className="text-slate-500 mt-1">Manage subjects and their corresponding sections.</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchInput placeholder="Search subjects..." />
          <SubjectFormDialog trigger={
            <Button className="bg-primary hover:bg-primary/90 flex gap-2 shadow-sm transition-all hover:shadow-md">
              <Plus className="w-4 h-4" />
              Add Subject
            </Button>
          } />
        </div>
      </div>

      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden glass">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/90 backdrop-blur-md">
              <TableRow>
                <TableHead className="font-semibold text-slate-700">Subject Name</TableHead>
                <TableHead className="font-semibold text-slate-700">Section</TableHead>
                <TableHead className="text-right font-semibold text-slate-700">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12 text-slate-500 bg-slate-50/30">
                    No subjects found.
                  </TableCell>
                </TableRow>
              ) : (
                subjects.map((subject: any) => (
                  <TableRow key={subject._id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="font-medium text-slate-900">{subject.name}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-sm font-medium text-slate-800">
                        {subject.section}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <SubjectFormDialog subject={subject} trigger={
                          <Button variant="ghost" size="icon-sm" className="text-slate-500 hover:text-primary hover:bg-primary/10">
                            <Edit className="w-4 h-4" />
                          </Button>
                        } />
                        <DeleteSubjectButton id={subject._id} />
                      </div>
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
