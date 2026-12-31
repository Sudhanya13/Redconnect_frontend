import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function getVolunteerApiAccess() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { error: { status: 401, message: "Please sign in to continue." } };
  }
  if (session.user.role !== "volunteer") {
    return { error: { status: 403, message: "Volunteer access is required." } };
  }

  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return {
      error: {
        status: 503,
        message: "The donation requests API is not configured.",
      },
    };
  }
  return { apiUrl };
}
