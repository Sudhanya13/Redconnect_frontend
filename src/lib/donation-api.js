import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function getDonationUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return {
      user: null,
      error: { status: 401, message: "Please sign in to continue." },
    };
  }
  if (!session.user?.email || !session.user?.name) {
    return {
      user: null,
      error: { status: 400, message: "Your account name or email is unavailable." },
    };
  }
  if (session.user.role && session.user.role !== "donor") {
    return {
      user: null,
      error: { status: 403, message: "Donor access is required." },
    };
  }
  return { user: session.user, error: null };
}

export async function proxyDonationApi(user, endpoint, options = {}) {
  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return Response.json(
      { message: "The donation requests API is not configured." },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(`${apiUrl}/${endpoint}`, {
      ...options,
      cache: "no-store",
      headers: {
        ...options.headers,
        "X-Redconnect-User-Email": user.email.trim().toLowerCase(),
        "X-Redconnect-User-Name": user.name.trim(),
        "X-Redconnect-User-Role": user.role || "donor",
      },
    });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : {};
    } catch {
      result = { message: "The donation requests API returned an invalid response." };
    }
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to connect to donation requests API:", error);
    return Response.json(
      { message: "Unable to connect to the donation requests API." },
      { status: 502 },
    );
  }
}

export async function proxyPublicDonationApi(endpoint) {
  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return Response.json(
      { message: "The donation requests API is not configured." },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(`${apiUrl}/${endpoint}`, { cache: "no-store" });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : {};
    } catch {
      result = { message: "The donation requests API returned an invalid response." };
    }
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to connect to public donation requests API:", error);
    return Response.json(
      { message: "Unable to connect to the donation requests API." },
      { status: 502 },
    );
  }
}
