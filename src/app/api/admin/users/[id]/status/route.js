import { getAdminApiAccess } from "@/lib/admin-api-access";

export async function PATCH(request, { params }) {
  const access = await getAdminApiAccess();
  if (access.error) {
    return Response.json(
      { message: access.error.message },
      { status: access.error.status },
    );
  }

  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Please provide a valid status." }, { status: 400 });
  }

  if (!["active", "blocked"].includes(body?.status)) {
    return Response.json({ message: "Invalid user status." }, { status: 400 });
  }

  try {
    const response = await fetch(
      `${access.apiUrl}/admin/users/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: body.status }),
      },
    );
    const result = await response.json();
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to update user status:", error);
    return Response.json(
      { message: "Unable to update user status." },
      { status: 502 },
    );
  }
}
