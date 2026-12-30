import { getAdminApiAccess } from "@/lib/admin-api-access";

export async function GET(request) {
  const access = await getAdminApiAccess();
  if (access.error) {
    return Response.json(
      { message: access.error.message },
      { status: access.error.status },
    );
  }

  const status = new URL(request.url).searchParams.get("status");
  if (status && !["active", "blocked"].includes(status)) {
    return Response.json({ message: "Invalid user status filter." }, { status: 400 });
  }

  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  try {
    const response = await fetch(`${access.apiUrl}/admin/users${query}`, {
      cache: "no-store",
    });
    const result = await response.json();
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to load admin users:", error);
    return Response.json(
      { message: "Unable to load community users." },
      { status: 502 },
    );
  }
}
