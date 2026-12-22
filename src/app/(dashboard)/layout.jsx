import DashboardHeader from "@/components/dashboard/shared/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/shared/DashboardSidebar";

const donorNavigation = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
  {
    label: "My donation requests",
    href: "/dashboard/donation-requests",
    icon: "requests",
  },
  {
    label: "Create request",
    href: "/dashboard/donation-requests/create",
    icon: "create",
  },
  { label: "Profile", href: "/profile", icon: "profile" },
];

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <DashboardSidebar
        items={donorNavigation}
        workspaceLabel="Donor dashboard"
      />
      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="Donor dashboard"
          description="Manage your donor profile and donation requests."
          roleLabel="Donor"
        />
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
