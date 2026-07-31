import { getSessions } from "@/actions/attendance";
import { getSubjects } from "@/actions/subject";
import { getSections } from "@/actions/reports";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Plus, Users, BookOpen } from "lucide-react";
import SessionFormDialog from "@/components/SessionFormDialog";
import SearchInput from "@/components/SearchInput";
import DateFilter from "@/components/DateFilter";
import SectionFilter from "@/components/SectionFilter";
import DeleteSessionButton from "@/components/DeleteSessionButton";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ q?: string, date?: string, section?: string }> }) {
  const { q, date, section } = await searchParams;
  const sessions = await getSessions(q, date, section);
  const subjects = await getSubjects();
  const sections = await getSections();

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Attendance</h1>
          <p className="text-slate-500 mt-1">Manage and mark attendance sessions.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <SearchInput placeholder="Search subject or topic..." />
          <SectionFilter sections={sections} />
          <DateFilter />
          <SessionFormDialog 
            subjects={subjects}
            trigger={
              <Button className="bg-primary hover:bg-primary/90 flex gap-2 shadow-sm hover:shadow-md transition-all">
                <Plus className="w-4 h-4" />
                New Session
              </Button>
            }
          />
        </div>
      </div>

      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden glass">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/90 backdrop-blur-md">
              <TableRow>
                <TableHead className="font-semibold text-slate-700">Date</TableHead>
                <TableHead className="font-semibold text-slate-700">Subject</TableHead>
                <TableHead className="font-semibold text-slate-700">Section</TableHead>
                <TableHead className="font-semibold text-slate-700">Type</TableHead>
                <TableHead className="text-right font-semibold text-slate-700">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-slate-500 bg-slate-50/30">
                    No sessions found. Start a new session.
                  </TableCell>
                </TableRow>
              ) : (
                sessions.map((session: any) => (
                  <TableRow key={session._id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="font-medium text-slate-900">{format(new Date(session.date), "dd MMM, yyyy")}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium text-slate-900">{session.subject}</div>
                        {session.topic && <div className="text-xs text-slate-500">{session.topic}</div>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="bg-blue-50/80 text-blue-700 px-2 py-1 rounded-md text-xs font-medium border border-blue-100 flex items-center w-fit gap-1 shadow-sm">
                        <Users className="w-3 h-3" />
                        Section {session.section}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="bg-emerald-50/80 text-emerald-700 px-2 py-1 rounded-md text-xs font-medium border border-emerald-100 flex items-center w-fit gap-1 shadow-sm">
                        <BookOpen className="w-3 h-3" />
                        {session.attendanceType} ({session.classType})
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end items-center gap-1">
                        <Link 
                          href={`/attendance/${session._id}`} 
                          className={buttonVariants({ variant: "ghost", size: "sm", className: "text-primary hover:text-primary/80 hover:bg-primary/10 transition-colors" })}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          View / Edit
                        </Link>
                        <DeleteSessionButton id={session._id} />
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
