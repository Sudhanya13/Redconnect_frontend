import { getVolunteerApiAccess } from "@/lib/volunteer-api-access";

export async function GET() {
  const access = await getVolunteerApiAccess();
  if (access.error) {
    return Response.json({ message: access.error.message }, { status: access.error.status });
  }

  try {
    const response = await fetch(`${access.apiUrl}/admin/donationRequests`, {
      cache: "no-store",
    });
    const body = await response.text();
    let result;
    try {
      result = body ? JSON.parse(body) : [];
    } catch {
      return Response.json(
        { message: "The donation requests API returned an invalid response." },
        { status: 502 },
      );
    }
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to load volunteer donation requests:", error);
    return Response.json(
      { message: "Unable to load donation requests." },
      { status: 502 },
    );
  }
}
