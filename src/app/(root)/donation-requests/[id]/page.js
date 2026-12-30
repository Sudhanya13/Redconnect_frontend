import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import DonationRequestDetails from "@/components/donation-requests/DonationRequestDetails";

export default async function DonationRequestDetailsPage({ params }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }
  if (session.user.role && session.user.role !== "donor") {
    redirect(`/dashboard/${session.user.role}`);
  }

  const { id } = await params;
  return (
    <DonationRequestDetails
      id={id}
      donor={{
        name: session.user.name || "",
        email: session.user.email || "",
      }}
    />
  );
}
