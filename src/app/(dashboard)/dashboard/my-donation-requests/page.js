import { headers } from "next/headers";
import { redirect } from "next/navigation";
import RoleDashboardLayout from "@/components/dashboard/RoleDashboardLayout";
import MyDonationRequests from "@/components/donation-requests/MyDonationRequests";
import { auth } from "@/lib/auth";

export default async function MyDonationRequestsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role && session.user.role !== "donor") {
    redirect(`/dashboard/${session.user.role}`);
  }

  return (
    <RoleDashboardLayout role="donor" session={session}>
      <div className="space-y-6">
        <header>
          <p className="text-sm font-semibold text-rose-600">Donor workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            My donation requests
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Filter and manage the requests you have created.
          </p>
        </header>
        <MyDonationRequests />
      </div>
    </RoleDashboardLayout>
  );
}
