import FundingSuccessPage from "@/components/dashboard/FundingSuccessPage";

export default async function DonorFundingSuccessPage({ searchParams }) {
  const { session_id: sessionId } = await searchParams;
  return <FundingSuccessPage role="donor" sessionId={sessionId} />;
}
