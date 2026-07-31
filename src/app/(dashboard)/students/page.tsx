import { getStudents } from "@/actions/student";
import { getSections } from "@/actions/reports";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Plus } from "lucide-react";
import StudentFormDialog from "@/components/StudentFormDialog";
import StudentTableClient from "@/components/StudentTableClient";
import SearchInput from "@/components/SearchInput";
import SectionFilter from "@/components/SectionFilter";
import TypeFilter from "@/components/TypeFilter";
import GroupFilter from "@/components/GroupFilter";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string, section?: string, type?: string, group?: string }> }) {
  const { q, section, type, group } = await searchParams;
  const students = await getStudents(q, section, type, group);
  const sections = await getSections();

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Students</h1>
          <p className="text-slate-500 mt-1">Manage your students and their details.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 items-center flex-wrap justify-end">
          <SearchInput placeholder="Search name or ID..." />
          <SectionFilter sections={sections} />
          <TypeFilter />
          <GroupFilter />
          <div className="flex gap-2">
            <Link href="/students/import" className={buttonVariants({ variant: "outline", className: "flex gap-2 bg-white/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all" })}>
              <FileSpreadsheet className="w-4 h-4" />
              Import
            </Link>
            <StudentFormDialog 
              trigger={
                <Button className="bg-primary hover:bg-primary/90 flex gap-2 shadow-sm hover:shadow-md transition-all">
                  <Plus className="w-4 h-4" />
                  Add Student
                </Button>
              } 
            />
          </div>
        </div>
      </div>

      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden glass">
        <CardContent className="p-0">
          <StudentTableClient students={students} />
        </CardContent>
      </Card>
    </div>
  );
}
