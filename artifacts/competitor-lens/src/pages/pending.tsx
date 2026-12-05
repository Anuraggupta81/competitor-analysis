import { AuthGate } from "@/components/auth-gate";
import AccessStatusPage from "@/components/access-status-page";
export default function PendingPage() {
  return <AuthGate mode="pending"><AccessStatusPage /></AuthGate>;
}
