import { AuthGate } from "@/components/auth-gate";
import AccessStatusPage from "@/components/access-status-page";
export default function BlockedPage() {
  return <AuthGate mode="blocked"><AccessStatusPage blocked /></AuthGate>;
}
