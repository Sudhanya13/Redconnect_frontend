import { getVolunteerApiAccess } from "@/lib/volunteer-api-access";

export async function PATCH(request, { params }) {
  const access = await getVolunteerApiAccess();
  if (access.error) {
    return Response.json({ message: access.error.message }, { status: access.error.status });
  }

  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return Response.json({ message: "Invalid donation request ID." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Please provide a valid donation status." }, { status: 400 });
  }
  if (!["pending", "inprogress", "done", "canceled"].includes(body?.status)) {
    return Response.json({ message: "Invalid donation request status." }, { status: 400 });
  }

  try {
    const response = await fetch(
      `${access.apiUrl}/volunteer/donationRequests/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: body.status }),
      },
    );
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : {};
    } catch {
      result = { message: "The donation requests API returned an invalid response." };
    }
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to update volunteer donation status:", error);
    return Response.json(
      { message: "Unable to update donation status." },
      { status: 502 },
    );
  }
}
