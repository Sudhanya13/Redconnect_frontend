import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function getAdminApiAccess() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return {
      error: { message: "Please sign in to access the admin API.", status: 401 },
    };
  }

  if (session.user.role !== "admin") {
    return {
      error: { message: "Admin access is required.", status: 403 },
    };
  }

  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return {
      error: { message: "The admin API URL is not configured.", status: 503 },
    };
  }

  return { apiUrl };
}
