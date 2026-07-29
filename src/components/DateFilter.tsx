"use client";

import { Input } from "@/components/ui/input";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition, useState, useEffect } from "react";

export default function DateFilter({ paramName = "date" }: { paramName?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [value, setValue] = useState(searchParams.get(paramName) || "");

  useEffect(() => {
    setValue(searchParams.get(paramName) || "");
  }, [searchParams, paramName]);

  const handleDateChange = (dateStr: string) => {
    setValue(dateStr);
    startTransition(() => {
      const params = new URLSearchParams(searchParams);
      if (dateStr) {
        params.set(paramName, dateStr);
      } else {
        params.delete(paramName);
      }
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div className="relative w-full max-w-[160px]">
      <Input
        type="date"
        className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm transition-all focus:ring-2 focus:ring-primary/20 text-slate-700"
        value={value}
        onChange={(e) => handleDateChange(e.target.value)}
      />
      {isPending && (
        <div className="absolute right-3 top-3 h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent pointer-events-none" />
      )}
    </div>
  );
}
