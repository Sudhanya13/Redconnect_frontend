import { getDonationUser, proxyDonationApi } from "@/lib/donation-api";

export async function PATCH(request, { params }) {
  const access = await getDonationUser();
  if (access.error) {
    return Response.json({ message: access.error.message }, { status: access.error.status });
  }
  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Please provide a valid request status." }, { status: 400 });
  }

  return proxyDonationApi(
    access.user,
    `donor/donationRequests/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
}
