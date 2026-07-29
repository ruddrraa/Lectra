import Link from "next/link";
import { CodeXml, Mail, Phone, ArrowLeft } from "lucide-react";

const LinkedinIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export const metadata = {
  title: "Developer Contact | Lectra",
};

export default function DeveloperPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-inter py-16 md:py-24">
      <div className="mx-auto w-full px-6 lg:px-10 max-w-3xl">
        <div className="p-10 md:p-16 text-center shadow-xl shadow-slate-200/50 bg-white rounded-3xl border border-slate-100">
          
          <div className="mx-auto w-16 h-16 bg-[#1b5e20]/10 rounded-full flex items-center justify-center mb-8">
            <CodeXml className="w-8 h-8 text-[#1b5e20]" />
          </div>
          
          <h1 className="text-4xl md:text-5xl text-slate-900 font-bold tracking-tight mb-4">
            Want a website like this?
          </h1>
          
          <p className="text-slate-500 mb-12 max-w-lg mx-auto leading-relaxed">
            Built to scale, designed to convert. I help businesses build fast, dynamic, and modern web solutions. Ready to upgrade your digital presence? Drop a message.
          </p>

          <div className="space-y-5 max-w-md mx-auto text-left">
            <a 
              href="mailto:rudrraaa@proton.me" 
              className="flex items-center gap-6 p-5 rounded-2xl border border-slate-100 hover:border-[#1b5e20]/30 hover:bg-slate-50/50 transition-all duration-300 group shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-[#1b5e20]/10 transition-colors duration-300">
                <Mail className="w-5 h-5 text-slate-500 group-hover:text-[#1b5e20] transition-colors" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-1">Email</p>
                <p className="text-slate-900 font-medium text-sm">rudrraaa@proton.me</p>
              </div>
            </a>

            <a 
              href="tel:+918240005142" 
              className="flex items-center gap-6 p-5 rounded-2xl border border-slate-100 hover:border-[#1b5e20]/30 hover:bg-slate-50/50 transition-all duration-300 group shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-[#1b5e20]/10 transition-colors duration-300">
                <Phone className="w-5 h-5 text-slate-500 group-hover:text-[#1b5e20] transition-colors" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-1">Phone</p>
                <p className="text-slate-900 font-medium text-sm">+91 8240005142</p>
              </div>
            </a>

            <a 
              href="https://linkedin.com/in/rudrraaa" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-6 p-5 rounded-2xl border border-slate-100 hover:border-[#1b5e20]/30 hover:bg-slate-50/50 transition-all duration-300 group shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-[#1b5e20]/10 transition-colors duration-300">
                <LinkedinIcon className="w-5 h-5 text-slate-500 group-hover:text-[#1b5e20] transition-colors" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-1">LinkedIn</p>
                <p className="text-slate-900 font-medium text-sm">linkedin.com/in/rudrraaa</p>
              </div>
            </a>
          </div>

          <div className="mt-16 pt-8 border-t border-slate-100">
            <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">
              Designed & Developed by Rudra Pratap Singh
            </p>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 justify-center font-medium transition-all duration-300 rounded-full bg-white text-slate-600 border border-slate-200 hover:border-[#1b5e20] hover:text-[#1b5e20] px-7 py-3 text-sm shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
