import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const generateMetadata = () => legalMetadata("refund");

export default function RefundPage() {
  return <LegalPage doc="refund" />;
}
