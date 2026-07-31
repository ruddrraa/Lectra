"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { previewExcelImport, commitExcelImport } from "@/actions/student";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function ImportStudentsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handlePreview = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await previewExcelImport(formData);
      if (res.error) {
        setError(res.error);
      } else {
        setPreviewData(res.preview);
      }
    } catch (err) {
      setError("An error occurred while reading the file.");
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!previewData?.validRecords) return;
    setLoading(true);
    try {
      const res = await commitExcelImport(previewData);
      if (res.success) {
        router.push("/students");
        router.refresh();
      }
    } catch (err) {
      setError("An error occurred during import.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/students" className={buttonVariants({ variant: "ghost", size: "icon", className: "rounded-full hover:bg-slate-200 transition-colors" })}>
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Import Students</h1>
          <p className="text-slate-500 mt-1">Upload an Excel file to bulk add students and historical attendance.</p>
        </div>
      </div>

      {!previewData ? (
        <Card className="border-0 shadow-lg rounded-2xl bg-white/60 backdrop-blur-xl">
          <CardHeader>
            <CardTitle>Upload Excel File</CardTitle>
            <CardDescription>
              Upload your attendance sheet. The system will automatically detect the student list and historical sessions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Input 
                id="excel" 
                type="file" 
                accept=".xlsx, .xls"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="file:bg-slate-100 file:text-slate-700 file:border-0 file:rounded-md file:px-4 file:py-2 hover:file:bg-slate-200 transition-colors cursor-pointer"
              />
            </div>
            {error && (
              <div className="text-red-500 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}
            <button 
              onClick={handlePreview} 
              disabled={!file || loading}
              className={buttonVariants({ className: "bg-primary hover:bg-primary/90 text-white shadow-md transition-all hover:shadow-lg" })}
            >
              {loading ? "Analyzing..." : "Preview Import"}
              {!loading && <Upload className="w-4 h-4 ml-2" />}
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid gap-4 md:grid-cols-5">
            <Card className="bg-blue-50/80 border-0 shadow-sm card-hover">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-blue-600">Total Rows</p>
                <p className="text-3xl font-bold text-blue-900">{previewData.totalRows}</p>
              </CardContent>
            </Card>
            <Card className="bg-green-50/80 border-0 shadow-sm card-hover">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-green-600">New Students</p>
                <p className="text-3xl font-bold text-green-900">{previewData.newStudents}</p>
              </CardContent>
            </Card>
            <Card className="bg-yellow-50/80 border-0 shadow-sm card-hover">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-yellow-600">To Update</p>
                <p className="text-3xl font-bold text-yellow-900">{previewData.existingToUpdate}</p>
              </CardContent>
            </Card>
            <Card className="bg-purple-50/80 border-0 shadow-sm card-hover">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-purple-600">Past Classes</p>
                <p className="text-3xl font-bold text-purple-900">{previewData.historicalSessions?.length || 0}</p>
              </CardContent>
            </Card>
            <Card className="bg-slate-50/80 border-0 shadow-sm card-hover">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-slate-600">Duplicates Skipped</p>
                <p className="text-3xl font-bold text-slate-900">
                  {previewData.totalRows - previewData.newStudents - previewData.existingToUpdate}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-lg rounded-2xl overflow-hidden glass">
            <CardHeader className="bg-white/50 border-b backdrop-blur-sm">
              <CardTitle className="text-lg">Preview Data</CardTitle>
            </CardHeader>
            <CardContent className="p-0 max-h-[400px] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-slate-50/90 backdrop-blur-md z-10 shadow-sm">
                  <TableRow>
                    <TableHead>Enrollment ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead>Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewData.validRecords.slice(0, 100).map((record: any, idx: number) => (
                    <TableRow key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="font-medium">{record.enrollmentId}</TableCell>
                      <TableCell>{record.name}</TableCell>
                      <TableCell>{record.section}</TableCell>
                      <TableCell>{record.attendanceType}</TableCell>
                    </TableRow>
                  ))}
                  {previewData.validRecords.length > 100 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-slate-500 py-4 bg-slate-50/30">
                        ... and {previewData.validRecords.length - 100} more records
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <button 
              onClick={handleImport} 
              disabled={loading}
              className={buttonVariants({ className: "bg-primary hover:bg-primary/90 text-white w-full sm:w-auto shadow-md hover:shadow-lg transition-all" })}
            >
              {loading ? "Importing..." : "Confirm & Import"}
              {!loading && <CheckCircle2 className="w-4 h-4 ml-2" />}
            </button>
            <button 
              onClick={() => setPreviewData(null)} 
              disabled={loading} 
              className={buttonVariants({ variant: "outline", className: "shadow-sm hover:shadow-md transition-all" })}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
