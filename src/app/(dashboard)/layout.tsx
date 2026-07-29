import AppSidebar from "@/components/layout/AppSidebar";
import Footer from "@/components/Footer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 font-inter">
      <AppSidebar />
      <main className="flex-1 overflow-y-auto w-full flex flex-col min-h-screen">
        <div className="flex-1">
          {children}
        </div>
        <Footer />
      </main>
    </div>
  );
}
