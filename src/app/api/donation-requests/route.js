import { getDonationUser, proxyDonationApi } from "@/lib/donation-api";

export async function GET() {
  const access = await getDonationUser();
  if (access.error) {
    return Response.json({ message: access.error.message }, { status: access.error.status });
  }
  return proxyDonationApi(access.user, "donor/donationRequests");
}

export async function POST(request) {
  const access = await getDonationUser();
  if (access.error) {
    return Response.json({ message: access.error.message }, { status: access.error.status });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Please submit valid request details." }, { status: 400 });
  }

  try {
    return await proxyDonationApi(access.user, "donor/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error("Failed to create donation request:", error);
    return Response.json({ message: "Unable to create the donation request." }, { status: 502 });
  }
}
