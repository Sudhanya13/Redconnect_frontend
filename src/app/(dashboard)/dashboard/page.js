import { headers } from "next/headers";
import { redirect } from "next/navigation";
import RoleDashboardLayout from "@/components/dashboard/RoleDashboardLayout";
import MyDonationRequests from "@/components/donation-requests/MyDonationRequests";
import { auth } from "@/lib/auth";

export default async function DonorDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role && session.user.role !== "donor") {
    redirect(`/dashboard/${session.user.role}`);
  }

  const name = session.user.name || session.user.email || "there";
  return (
    <RoleDashboardLayout role="donor" session={session}>
      <div className="space-y-7">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">
            Your dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Welcome, {name}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Review and manage the donation requests you have created.
          </p>
        </section>
        <MyDonationRequests maxItems={3} showFilters={false} hideWhenEmpty />
      </div>
    </RoleDashboardLayout>
  );
}
