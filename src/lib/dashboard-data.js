import { getAdminApiAccess } from "@/lib/admin-api-access";

async function fetchDashboardData(endpoint, label) {
  let apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (endpoint.startsWith("admin/")) {
    const access = await getAdminApiAccess();
    if (access.error) {
      return { data: null, error: access.error.message };
    }
    apiUrl = access.apiUrl;
  }

  if (!apiUrl) {
    return {
      data: null,
      error: `${label} are unavailable because API_URL is not configured.`,
    };
  }

  try {
    const response = await fetch(`${apiUrl}/${endpoint}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`${label} API returned ${response.status}.`);
    }

    const data = await response.json();
    return { data, error: "" };
  } catch (error) {
    console.error(`Failed to load ${label.toLowerCase()}:`, error);
    return {
      data: null,
      error: `We couldn’t load ${label.toLowerCase()}. Please try again later.`,
    };
  }
}

export async function fetchDashboardCollection(endpoint, label) {
  const result = await fetchDashboardData(endpoint, label);
  if (result.error) return { data: [], error: result.error };
  if (!Array.isArray(result.data)) {
    return {
      data: [],
      error: `${label} API returned an invalid response.`,
    };
  }
  return result;
}

export async function fetchDashboardResource(endpoint, label) {
  const result = await fetchDashboardData(endpoint, label);
  if (result.error) return result;
  if (!result.data || typeof result.data !== "object" || Array.isArray(result.data)) {
    return {
      data: null,
      error: `${label} API returned an invalid response.`,
    };
  }
  return result;
}
