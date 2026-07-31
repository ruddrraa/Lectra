"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen } from "lucide-react";

export default function TypeFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentType = searchParams.get("type") || "all";

  const handleChange = (val: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (val && val !== "all") {
      params.set("type", val);
      params.delete("group"); // Reset group when changing type
    } else {
      params.delete("type");
      params.delete("group"); // Reset group when changing type
    }
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2 bg-white/50 backdrop-blur-sm border border-slate-200 rounded-md px-3 h-9 shadow-sm">
      <BookOpen className="w-4 h-4 text-slate-400" />
      <Select value={currentType} onValueChange={handleChange}>
        <SelectTrigger className="border-0 bg-transparent h-8 w-[100px] shadow-none focus:ring-0 p-0 text-sm font-medium">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="Theory">Theory</SelectItem>
          <SelectItem value="Lab">Lab</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
