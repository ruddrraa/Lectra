import { getReportData, getSections } from "@/actions/reports";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import SearchInput from "@/components/SearchInput";
import DateRangeFilter from "@/components/DateRangeFilter";
import SectionFilter from "@/components/SectionFilter";
import TypeFilter from "@/components/TypeFilter";
import GroupFilter from "@/components/GroupFilter";

export const dynamic = "force-dynamic";

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ section?: string, q?: string, startDate?: string, endDate?: string, type?: string, group?: string }> }) {
  const { section: qSection, q, startDate, endDate, type, group } = await searchParams;
  const sections = await getSections();
  const selectedSection = qSection || (sections.length > 0 ? sections[0] : null);

  const { report, sessions } = selectedSection 
    ? await getReportData(selectedSection, q, startDate, endDate, type, group) 
    : { report: [], sessions: [] };

  const exportUrl = new URLSearchParams();
  if (selectedSection) exportUrl.set("section", selectedSection);
  if (type) exportUrl.set("type", type);
  if (group) exportUrl.set("group", group);
  if (startDate) exportUrl.set("startDate", startDate);
  if (endDate) exportUrl.set("endDate", endDate);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Reports</h1>
          <p className="text-slate-500 mt-1">View overall attendance percentage and export data.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-wrap justify-end">
          <SearchInput placeholder="Search name or ID..." />
          <SectionFilter sections={sections} />
          <TypeFilter />
          <GroupFilter />
          <DateRangeFilter />
          {selectedSection && (
            <Link href={`/api/export?${exportUrl.toString()}`} target="_blank" className="bg-[#1e8449] hover:bg-[#145a32] flex items-center justify-center h-9 px-4 rounded-md text-sm font-medium gap-2 shadow-sm hover:shadow-md transition-all text-white">
              <Download className="w-4 h-4" />
              Export
            </Link>
          )}
        </div>
      </div>

      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden glass">
        <CardContent className="p-0 overflow-x-auto w-full">
          <Table className="min-w-full">
            <TableHeader className="bg-slate-50/90 backdrop-blur-md">
              <TableRow>
                <TableHead className="font-semibold whitespace-nowrap text-slate-700">Name</TableHead>
                <TableHead className="font-semibold whitespace-nowrap text-slate-700">Enrollment ID</TableHead>
                <TableHead className="font-semibold whitespace-nowrap text-slate-700">Attendance %</TableHead>
                <TableHead className="font-semibold whitespace-nowrap text-slate-700">Present / Total</TableHead>
                {sessions.map((session: any) => (
                  <TableHead key={session._id} className="text-center font-semibold text-xs whitespace-nowrap min-w-[80px] text-slate-600">
                    {new Date(session.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4 + sessions.length} className="text-center py-12 text-slate-500 bg-slate-50/30">
                    No students or attendance records found for this criteria.
                  </TableCell>
                </TableRow>
              ) : (
                report.map((item: any) => (
                  <TableRow key={item.student._id} className="hover:bg-slate-50/50 transition-colors">
                    <TableCell className="font-medium text-slate-900">{item.student.name}</TableCell>
                    <TableCell className="text-slate-600">{item.student.enrollmentId}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-slate-100 rounded-full h-2.5 max-w-[80px] overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${item.percentage < 75 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className={`text-sm font-bold ${item.percentage < 75 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {item.percentage}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-500 text-sm whitespace-nowrap font-medium">
                      {item.presentClasses} / {item.totalClasses}
                    </TableCell>
                    {item.sessions.map((s: any) => (
                      <TableCell key={s.sessionId} className="text-center">
                        {s.present ? (
                          <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-md text-xs">{s.classCount}</span>
                        ) : (
                          <span className="text-red-400 font-medium">-</span>
                        )}
                      </TableCell>
                    ))}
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
