import FundingSuccessPage from "@/components/dashboard/FundingSuccessPage";

export default async function AdminFundingSuccessPage({ searchParams }) {
  const { session_id: sessionId } = await searchParams;
  return <FundingSuccessPage role="admin" sessionId={sessionId} />;
}
