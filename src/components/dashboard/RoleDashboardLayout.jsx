import { auth } from "@/lib/auth";
import DashboardHeader from "@/components/dashboard/shared/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/shared/DashboardSidebar";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

const supportedRoles = ["admin", "donor", "volunteer"];

export default async function RoleDashboardLayout({
  children,
  role,
  session: providedSession,
}) {
  const session =
    providedSession ?? (await auth.api.getSession({ headers: await headers() }));

  if (!session) {
    redirect("/login");
  }

  if (!supportedRoles.includes(role)) {
    notFound();
  }

  const userRole = supportedRoles.includes(session.user?.role)
    ? session.user.role
    : "donor";

  if (role !== userRole) {
    redirect(`/dashboard/${userRole}`);
  }

  const roleBasePath = `/dashboard/${role}`;
  const navigation = [
    ...(role === "admin"
      ? [
          { label: "Overview", href: roleBasePath, icon: "dashboard" },
          {
            label: "All requests",
            href: `${roleBasePath}/requests`,
            icon: "requests",
          },
          {
            label: "Create request",
            href: `${roleBasePath}/create`,
            icon: "create",
          },
          { label: "My profile", href: "/profile", icon: "profile" },
          {
            label: "All users",
            href: `${roleBasePath}/users`,
            icon: "users",
          },
          {
            label: "Funding",
            href: `${roleBasePath}/funding`,
            icon: "funding",
          },
        ]
      : role === "donor"
        ? [
            { label: "Dashboard", href: roleBasePath, icon: "dashboard" },
          {
            label: "My donation requests",
            href: "/dashboard/my-donation-requests",
            icon: "requests",
          },
          {
            label: "Create request",
            href: `${roleBasePath}/create`,
            icon: "create",
          },
          {
            label: "Funding",
            href: `${roleBasePath}/funding`,
            icon: "funding",
          },
        ]
        : [
            { label: "Dashboard", href: roleBasePath, icon: "dashboard" },
            {
              label: "All blood donation requests",
              href: "/dashboard/all-blood-donation-request",
              icon: "requests",
            },
            { label: "Profile", href: "/profile", icon: "profile" },
            {
              label: "Funding",
              href: `${roleBasePath}/funding`,
              icon: "funding",
            },
          ]),
  ];
  const roleLabel = `${role[0].toUpperCase()}${role.slice(1)}`;
  const userName = session.user?.name || session.user?.email || roleLabel;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <DashboardSidebar
        items={navigation}
        homeHref={roleBasePath}
        workspaceLabel={`${roleLabel} dashboard`}
      />
      <div className="min-w-0 flex-1">
        <DashboardHeader
          title={`${roleLabel} dashboard`}
          description={`Manage your ${role} workspace.`}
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
