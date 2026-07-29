"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users } from "lucide-react";

export default function SectionFilter({ sections = [] }: { sections: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const currentSection = searchParams.get("section") || "all";

  const handleValueChange = (value: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (!value || value === "all") {
      params.delete("section");
    } else {
      params.set("section", value);
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-full text-slate-500 font-medium text-sm">
        <Users className="w-4 h-4" />
        <span className="hidden sm:inline">Section</span>
      </div>
      <Select value={currentSection} onValueChange={handleValueChange}>
        <SelectTrigger className="w-[120px] rounded-full bg-white shadow-sm">
          <SelectValue placeholder="All Sections" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Sections</SelectItem>
          {sections.map(section => (
            <SelectItem key={section} value={section}>
              Section {section}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
