"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteSession } from "@/actions/attendance";
import { useRouter } from "next/navigation";

export default function DeleteSessionButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this session and all its attendance records? This action cannot be undone.")) {
      setLoading(true);
      await deleteSession(id);
      setLoading(false);
      router.push("/attendance");
    }
  };

  return (
    <Button 
      variant="ghost" 
      size="sm" 
      onClick={handleDelete} 
      disabled={loading}
      className="text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors"
      title="Delete Session"
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  );
}
