import RoleDashboardLayout from "@/components/dashboard/RoleDashboardLayout";

export default function DonorDashboardLayout({ children }) {
  return (
    <RoleDashboardLayout role="donor">
      {children}
    </RoleDashboardLayout>
  );
}
