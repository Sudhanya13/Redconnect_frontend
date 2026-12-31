export async function GET() {
  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return Response.json(
      { message: "The contributions API is not configured." },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(`${apiUrl}/funds`, { cache: "no-store" });
    const body = await response.text();
    let result;
    try {
      result = body ? JSON.parse(body) : {};
    } catch {
      result = {
        message: `The backend returned a non-JSON response (HTTP ${response.status}).`,
      };
    }
    return Response.json(result, { status: response.status });
  } catch (error) {
    console.error("Failed to load paid contributions:", error);
    return Response.json(
      { message: "Unable to load contributions right now." },
      { status: 502 },
    );
  }
}
