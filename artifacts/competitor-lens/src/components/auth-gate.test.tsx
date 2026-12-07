import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthGate } from "./auth-gate";

const mocks = vi.hoisted(() => ({
  setLocation: vi.fn(),
}));

vi.mock("wouter", () => ({
  useLocation: () => ["/", mocks.setLocation],
}));

vi.mock("@workspace/api-client-react", () => ({
  getGetCurrentUserQueryKey: () => ["current-user"],
  useGetCurrentUser: () => ({
    data: { user: null, canAccess: false, consentRequired: true, consentDeclined: false },
    isLoading: false,
    isSuccess: true,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
}));

describe("AuthGate consent routing", () => {
  beforeEach(() => {
    mocks.setLocation.mockClear();
  });

  it("sends a first-time pending identity to consent before rendering the dashboard", async () => {
    render(<AuthGate mode="approved"><div>Protected dashboard</div></AuthGate>);

    expect(screen.queryByText("Protected dashboard")).toBeNull();
    await waitFor(() => {
      expect(mocks.setLocation).toHaveBeenCalledWith("/consent", { replace: true });
    });
  });
});
