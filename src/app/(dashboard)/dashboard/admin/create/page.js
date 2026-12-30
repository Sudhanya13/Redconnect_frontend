import CreateDonationRequestPage from "../../donor/create/page";

export default function AdminCreateRequestPage() {
  return (
    <CreateDonationRequestPage
      backHref="/dashboard/admin/requests"
      successHref="/dashboard/admin/requests"
      workspaceLabel="Admin"
    />
  );
}
