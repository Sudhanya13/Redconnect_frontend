import { redirect } from "next/navigation";

export default function LegacyMyDonationRequestsPage() {
  redirect("/dashboard/my-donation-requests");
}
