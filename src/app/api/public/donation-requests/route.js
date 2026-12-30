import { proxyPublicDonationApi } from "@/lib/donation-api";

export async function GET() {
  return proxyPublicDonationApi("donationRequests/pending");
}
