import { getDashboardStats } from "@/actions/dashboard";
import { getSections } from "@/actions/reports";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, BookOpen, Percent, Calendar } from "lucide-react";
import DashboardChart from "@/components/DashboardChart";
import DateFilter from "@/components/DateFilter";
import SearchInput from "@/components/SearchInput";
import SectionFilter from "@/components/SectionFilter";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ date?: string, q?: string, section?: string }> }) {
  const { date, q, section } = await searchParams;
  const stats = await getDashboardStats(date, q, section);
  const sections = await getSections();

  const displayDate = date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Today";

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back. Here is your overview for {displayDate}.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput placeholder="Search subject or topic..." />
          <SectionFilter sections={sections} />
          <DateFilter />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow rounded-2xl overflow-hidden relative glass">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/50"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Students</CardTitle>
            <div className="p-2 bg-primary/10 rounded-full">
              <Users className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{stats.totalStudents}</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow rounded-2xl overflow-hidden relative glass">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-blue-400"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Classes</CardTitle>
            <div className="p-2 bg-blue-100 rounded-full">
              <BookOpen className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{stats.totalClasses}</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg rounded-2xl overflow-hidden relative bg-gradient-to-br from-primary to-primary/80 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-primary-foreground/90">Overall Attendance</CardTitle>
            <div className="p-2 bg-white/20 rounded-full">
              <Percent className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.overallAttendance}%</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow rounded-2xl overflow-hidden relative glass">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-emerald-400"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Selected Day Sessions</CardTitle>
            <div className="p-2 bg-emerald-100 rounded-full">
              <Calendar className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{stats.todaysSessions.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="md:col-span-4 border-0 shadow-md rounded-2xl glass">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800">Attendance Trends</CardTitle>
            <CardDescription className="text-slate-500">Average attendance percentage over recent sessions.</CardDescription>
          </CardHeader>
          <CardContent className="pl-0">
            <DashboardChart data={stats.chartData} />
          </CardContent>
        </Card>

        <Card className="md:col-span-3 border-0 shadow-md rounded-2xl glass flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800">{displayDate}'s Sessions</CardTitle>
            <CardDescription className="text-slate-500">Classes scheduled for this date.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto max-h-[350px]">
            {stats.todaysSessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-slate-50/50 rounded-xl border border-slate-100">
                <Calendar className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-sm font-medium text-slate-500">No sessions scheduled.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.todaysSessions.map((session: any) => (
                  <div key={session._id} className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-100 hover:border-primary/20 hover:shadow-sm transition-all group">
                    <div>
                      <p className="font-semibold text-slate-900 group-hover:text-primary transition-colors">{session.subject}</p>
                      <p className="text-sm text-slate-500 mt-1">{session.section} • {session.topic}</p>
                    </div>
                    <div className="text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-lg">
                      {session.classType}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
