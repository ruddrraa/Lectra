import Link from "next/link";
import { CodeXml } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto py-6 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p className="text-sm text-slate-500 font-medium">
          &copy; {new Date().getFullYear()} Lectra. All rights reserved.
        </p>
        <Link 
          href="/developer" 
          className="group flex items-center gap-2 text-sm text-slate-500 hover:text-[#1b5e20] transition-colors"
        >
          <CodeXml className="w-4 h-4 group-hover:text-[#ffbd38] transition-colors" />
          <span>Developer Contact</span>
        </Link>
      </div>
    </footer>
  );
}
