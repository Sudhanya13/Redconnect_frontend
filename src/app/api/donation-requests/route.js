import { headers } from "next/headers";
import { auth } from "@/lib/auth";

async function getDonorSession() {
  return auth.api.getSession({ headers: await headers() });
}

function getApiUrl() {
  return process.env.API_URL?.replace(/\/+$/, "");
}

export async function GET() {
  const session = await getDonorSession();
  if (!session) {
    return Response.json({ message: "Please sign in to view your requests." }, { status: 401 });
  }

  const apiUrl = getApiUrl();
  if (!apiUrl) {
    return Response.json({ message: "The donation requests API is not configured." }, { status: 503 });
  }

  try {
    const response = await fetch(
      `${apiUrl}/donationRequests?donorId=${encodeURIComponent(session.user.id)}`,
      { cache: "no-store" },
    );
    const result = await response.json();
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to load donation requests:", error);
    return Response.json({ message: "Unable to load donation requests." }, { status: 502 });
  }
}

export async function POST(request) {
  const session = await getDonorSession();
  if (!session) {
    return Response.json({ message: "Please sign in to create a request." }, { status: 401 });
  }

  const apiUrl = getApiUrl();
  if (!apiUrl) {
    return Response.json({ message: "The donation requests API is not configured." }, { status: 503 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Please submit valid request details." }, { status: 400 });
  }

  try {
    const response = await fetch(`${apiUrl}/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...body,
        donorId: session.user.id,
        donorName: session.user.name,
      }),
    });
    const result = await response.json();
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to create donation request:", error);
    return Response.json({ message: "Unable to create the donation request." }, { status: 502 });
  }
}
