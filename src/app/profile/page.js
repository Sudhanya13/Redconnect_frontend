import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import RoleDashboardLayout from "@/components/dashboard/RoleDashboardLayout";
import ProfileForm from "./ProfileForm";

export default async function MyProfilePage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/login");
  }

  const { user } = session;
  const role = ["admin", "donor", "volunteer"].includes(user.role)
    ? user.role
    : "donor";

  return (
    <RoleDashboardLayout role={role} session={session}>
      <ProfileForm
        profile={{
          name: user.name,
          email: user.email,
          role,
          bloodGroup: user.bloodGroup || "",
          state: user.state || "",
          district: user.district || "",
          subdistrict: user.subdistrict || "",
        }}
      />
    </RoleDashboardLayout>
  );
}
