"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Users } from "lucide-react";
import { useState, useEffect } from "react";

export default function GroupFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentType = searchParams.get("type");
  const [group, setGroup] = useState(searchParams.get("group") || "");

  useEffect(() => {
    setGroup(searchParams.get("group") || "");
  }, [searchParams]);

  // Only show Group filter if Type is "Lab"
  if (currentType !== "Lab") return null;

  const handleBlur = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (group.trim()) {
      params.set("group", group.trim());
    } else {
      params.delete("group");
    }
    router.push(`?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleBlur();
    }
  };

  return (
    <div className="flex items-center gap-2 bg-white/50 backdrop-blur-sm border border-slate-200 rounded-md px-3 h-9 shadow-sm w-[130px]">
      <Users className="w-4 h-4 text-slate-400" />
      <Input 
        value={group}
        onChange={(e) => setGroup(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder="Group..."
        className="border-0 bg-transparent h-8 shadow-none focus-visible:ring-0 p-0 text-sm font-medium"
      />
    </div>
  );
}
