import { getAdminApiAccess } from "@/lib/admin-api-access";

export async function GET() {
  const access = await getAdminApiAccess();
  if (access.error) {
    return Response.json(
      { message: access.error.message },
      { status: access.error.status },
    );
  }

  try {
    const response = await fetch(`${access.apiUrl}/admin/stats`, {
      cache: "no-store",
    });
    const result = await response.json();
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to load admin statistics:", error);
    return Response.json(
      { message: "Unable to load admin statistics." },
      { status: 502 },
    );
  }
}
