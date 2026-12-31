import { headers } from "next/headers";
import { redirect } from "next/navigation";
import RoleDashboardLayout from "@/components/dashboard/RoleDashboardLayout";
import VolunteerDonationRequests from "@/components/dashboard/VolunteerDonationRequests";
import { auth } from "@/lib/auth";

export default async function AllBloodDonationRequestsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role !== "volunteer") {
    redirect(`/dashboard/${session.user.role || "donor"}`);
  }

  return (
    <RoleDashboardLayout role="volunteer" session={session}>
      <div className="space-y-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">
            Volunteer workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            All blood donation requests
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Search and filter community requests. Volunteers can update donation status only.
          </p>
        </header>
        <VolunteerDonationRequests />
      </div>
    </RoleDashboardLayout>
  );
}
