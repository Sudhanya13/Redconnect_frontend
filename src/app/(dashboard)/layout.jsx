import { auth } from "@/lib/auth";
import DashboardHeader from "@/components/dashboard/shared/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/shared/DashboardSidebar";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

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
  { label: "Funding", href: "/funding", icon: "funding" },
  { label: "Profile", href: "/profile", icon: "profile" },
];

export default async function DashboardLayout({ children }) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login");
  }

  const userName = session.user?.name || session.user?.email || "Donor";
  const userRole = session.user?.role;
  const roleLabel =
    typeof userRole === "string" && userRole.length > 0
      ? `${userRole[0].toUpperCase()}${userRole.slice(1)}`
      : "Donor";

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
          roleLabel={roleLabel}
          userName={userName}
          userEmail={session.user?.email || ""}
        />
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
