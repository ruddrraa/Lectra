import { getSessionDetails } from "@/actions/attendance";
import { notFound } from "next/navigation";
import AttendanceMarker from "@/components/AttendanceMarker";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft, Calendar, Users, BookOpen } from "lucide-react";
import Link from "next/link";
import DeleteSessionButton from "@/components/DeleteSessionButton";

export const dynamic = "force-dynamic";

export default async function SessionDetailsPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const data = await getSessionDetails(sessionId);
  if (!data) return notFound();

  const { session, records } = data;
  const formattedDate = new Date(session.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/attendance" className={buttonVariants({ variant: "ghost", size: "icon", className: "rounded-full" })}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Mark Attendance</h1>
          <p className="text-gray-500 mt-1">Check the students present for this session.</p>
        </div>
        <DeleteSessionButton id={session._id} />
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gray-50 border-0 shadow-sm md:col-span-2">
          <CardContent className="p-6 space-y-1">
            <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> {session.subject}
            </p>
            <p className="text-xl font-bold text-gray-900">{session.topic || "No topic specified"}</p>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-0 shadow-sm">
          <CardContent className="p-6 space-y-1">
            <p className="text-sm font-medium text-blue-600 flex items-center gap-2">
              <Users className="w-4 h-4" /> Section {session.group ? "& Group" : ""}
            </p>
            <p className="text-xl font-bold text-blue-900">
              {session.section} {session.group ? `(Group: ${session.group})` : ""}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-0 shadow-sm">
          <CardContent className="p-6 space-y-1">
            <p className="text-sm font-medium text-green-600 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Date
            </p>
            <p className="text-xl font-bold text-green-900">{formattedDate}</p>
          </CardContent>
        </Card>
      </div>

      <AttendanceMarker sessionId={session._id} initialRecords={records} />
    </div>
  );
}
