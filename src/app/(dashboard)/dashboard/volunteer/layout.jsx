import RoleDashboardLayout from "@/components/dashboard/RoleDashboardLayout";

export default function VolunteerDashboardLayout({ children }) {
  return (
    <RoleDashboardLayout role="volunteer">
      {children}
    </RoleDashboardLayout>
  );
}
