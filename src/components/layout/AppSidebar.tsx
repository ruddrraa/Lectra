"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, ClipboardCheck, FileBarChart, LogOut, Menu, Book, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Subjects", href: "/subjects", icon: Book },
  { name: "Students", href: "/students", icon: Users },
  { name: "Attendance", href: "/attendance", icon: ClipboardCheck },
  { name: "Reports", href: "/reports", icon: FileBarChart },
];

export default function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      <div className="md:hidden p-4 bg-[#1b5e20] text-white border-b border-green-800 flex items-center justify-between">
        <div className="font-bold text-xl flex items-center gap-2">
          <Leaf className="w-6 h-6 text-green-300" />
          Lectra
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="text-white hover:bg-white/10">
          <Menu className="h-6 w-6" />
        </Button>
      </div>

      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-[#1b5e20] text-white border-r border-green-800 transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static md:h-screen flex flex-col shadow-2xl md:shadow-none",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1b5e20] font-bold shadow-sm">
             <Leaf className="w-6 h-6" />
           </div>
           <span className="text-2xl font-bold font-inter text-white tracking-tight">Lectra</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-full transition-all duration-200 font-medium text-sm",
                  isActive 
                    ? "bg-green-600/40 text-white shadow-inner backdrop-blur-sm" 
                    : "text-green-100 hover:bg-white/10 hover:text-white"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-green-300" : "opacity-80")} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-green-800/50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-full text-green-100 hover:bg-red-500/20 hover:text-red-100 transition-colors font-medium text-sm"
          >
            <LogOut className="w-5 h-5 opacity-80" />
            Logout
          </button>
        </div>
      </div>
      
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
