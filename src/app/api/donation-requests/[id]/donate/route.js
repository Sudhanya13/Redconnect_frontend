import { getDonationUser, proxyDonationApi } from "@/lib/donation-api";

export async function PATCH(_request, { params }) {
  const access = await getDonationUser();
  if (access.error) {
    return Response.json({ message: access.error.message }, { status: access.error.status });
  }
  const { id } = await params;
  return proxyDonationApi(
    access.user,
    `donationRequests/${encodeURIComponent(id)}/donate`,
    { method: "PATCH" },
  );
}
