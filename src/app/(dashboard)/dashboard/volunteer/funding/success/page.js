import FundingSuccessPage from "@/components/dashboard/FundingSuccessPage";

export default async function VolunteerFundingSuccessPage({ searchParams }) {
  const { session_id: sessionId } = await searchParams;
  return <FundingSuccessPage role="volunteer" sessionId={sessionId} />;
}
