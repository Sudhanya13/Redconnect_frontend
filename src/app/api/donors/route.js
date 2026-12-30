export async function GET(request) {
  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return Response.json(
      { message: "The donor directory API is not configured." },
      { status: 503 },
    );
  }

  const incoming = new URL(request.url).searchParams;
  const query = new URLSearchParams();
  for (const field of ["bloodGroup", "state", "district", "subdistrict", "search"]) {
    const value = incoming.get(field)?.trim();
    if (value) query.set(field, value);
  }

  try {
    const suffix = query.size ? `?${query.toString()}` : "";
    const response = await fetch(`${apiUrl}/users${suffix}`, { cache: "no-store" });
    const result = await response.json();
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to load donor directory:", error);
    return Response.json(
      { message: "Unable to load donors right now." },
      { status: 502 },
    );
  }
}
