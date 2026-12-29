import RoleDashboardLayout from "@/components/dashboard/RoleDashboardLayout";

export default function AdminDashboardLayout({ children }) {
  return (
    <RoleDashboardLayout role="admin">
      {children}
    </RoleDashboardLayout>
  );
}
