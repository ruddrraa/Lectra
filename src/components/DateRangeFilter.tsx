"use client";

import { Input } from "@/components/ui/input";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition, useState, useEffect } from "react";

export default function DateRangeFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  
  const [startDate, setStartDate] = useState(searchParams.get("startDate") || "");
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || "");

  useEffect(() => {
    setStartDate(searchParams.get("startDate") || "");
    setEndDate(searchParams.get("endDate") || "");
  }, [searchParams]);

  const updateFilters = (newStart: string, newEnd: string) => {
    setStartDate(newStart);
    setEndDate(newEnd);
    startTransition(() => {
      const params = new URLSearchParams(searchParams);
      if (newStart) params.set("startDate", newStart);
      else params.delete("startDate");
      
      if (newEnd) params.set("endDate", newEnd);
      else params.delete("endDate");
      
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <Input
          type="date"
          className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm transition-all focus:ring-2 focus:ring-primary/20 text-slate-700 w-36"
          value={startDate}
          onChange={(e) => updateFilters(e.target.value, endDate)}
          placeholder="Start"
        />
      </div>
      <span className="text-slate-400 text-sm">to</span>
      <div className="relative">
        <Input
          type="date"
          className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm transition-all focus:ring-2 focus:ring-primary/20 text-slate-700 w-36"
          value={endDate}
          onChange={(e) => updateFilters(startDate, e.target.value)}
          placeholder="End"
        />
        {isPending && (
          <div className="absolute right-3 top-3 h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent pointer-events-none" />
        )}
      </div>
    </div>
  );
}
