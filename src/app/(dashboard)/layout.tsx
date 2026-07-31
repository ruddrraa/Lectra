import AppSidebar from "@/components/layout/AppSidebar";
import Footer from "@/components/Footer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-gray-50 font-inter overflow-hidden">
      <AppSidebar />
      <main className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 flex flex-col h-[100dvh]">
        <div className="flex-1 min-w-0">
          {children}
        </div>
        <Footer />
      </main>
    </div>
  );
}
