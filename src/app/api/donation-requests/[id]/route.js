import { getDonationUser, proxyDonationApi } from "@/lib/donation-api";

export async function GET(_request, { params }) {
  const access = await getDonationUser();
  if (access.error) {
    return Response.json({ message: access.error.message }, { status: access.error.status });
  }
  const { id } = await params;
  return proxyDonationApi(access.user, `donationRequests/${encodeURIComponent(id)}`);
}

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
    return Response.json({ message: "Please provide valid request details." }, { status: 400 });
  }

  return proxyDonationApi(access.user, `donor/donationRequests/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function DELETE(_request, { params }) {
  const access = await getDonationUser();
  if (access.error) {
    return Response.json({ message: access.error.message }, { status: access.error.status });
  }
  const { id } = await params;
  return proxyDonationApi(access.user, `donor/donationRequests/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
