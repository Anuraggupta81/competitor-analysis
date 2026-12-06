import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminPage from "./admin";
import DashboardPage from "./dashboard";

const api = vi.hoisted(() => {
  const noop = () => undefined;
  const session = {
    data: {
      user: {
        id: 1,
        name: "Ada Admin",
        email: "ada@example.invalid",
        role: "admin",
        status: "approved",
        avatarUrl: null,
      },
      canAccess: true,
    },
    isLoading: false,
    isSuccess: true,
    isError: false,
    isFetching: false,
    refetch: noop,
  };
  const settings = {
    data: {
      maxCompetitors: 5,
      defaultCompetitors: 2,
      dailyLimit: 10,
      usedToday: 0,
      remainingToday: 10,
      provider: "firecrawl",
      aiServiceEmail: "adminaibatch6@gmail.com",
    },
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: noop,
  };
  const list = { data: { items: [], total: 0 }, isLoading: false, isError: false, isFetching: false, refetch: noop };
  const users = {
    data: {
      users: [{
        id: 2,
        email: "adminaibatch6@gmail.com",
        name: "AI Service",
        avatarUrl: null,
        role: "service",
        status: "approved",
        isServiceAccount: true,
        createdAt: "2026-12-02T00:00:00.000Z",
        lastLoginAt: null,
        activeAiEmail: "adminaibatch6@gmail.com",
      }],
    },
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: noop,
  };
  const adminSettings = {
    data: {
      ...settings.data,
      description: "How many competitors the AI searches for and compares, 1-10",
      updatedByEmail: "ada@example.invalid",
      updatedAt: "2026-12-02T00:00:00.000Z",
    },
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: noop,
  };
  return { session, settings, list, users, adminSettings, noop };
});

vi.mock("@workspace/api-client-react", () => ({
  getGetAdminComparisonQueryKey: () => ["admin-comparison"],
  getGetAdminSettingsQueryKey: () => ["admin-settings"],
  getGetComparisonSettingsQueryKey: () => ["settings"],
  getGetCurrentUserQueryKey: () => ["current-user"],
  getGetMyComparisonQueryKey: () => ["my-comparison"],
  getListAdminAiActivityQueryKey: () => ["admin-activity"],
  getListAdminComparisonsQueryKey: () => ["admin-comparisons"],
  getListAdminVendorFailuresQueryKey: () => ["vendor-failures"],
  getListAdminUsersQueryKey: () => ["admin-users"],
  getListMyComparisonsQueryKey: () => ["my-comparisons"],
  useCreateComparison: () => ({ mutate: api.noop, isPending: false }),
  useGetAdminComparison: () => ({ data: undefined, isLoading: false, isError: false, isFetching: false, refetch: api.noop }),
  useGetAdminSettings: () => api.adminSettings,
  useGetComparisonSettings: () => api.settings,
  useGetCurrentUser: () => api.session,
  useGetMyComparison: () => ({ data: undefined, isLoading: false, isError: false, isFetching: false, refetch: api.noop }),
  useListAdminAiActivity: () => api.list,
  useListAdminComparisons: () => api.list,
  useListAdminVendorFailures: () => ({
    ...api.list,
    data: { vendors: [], total: 0, spike: { recentFailureCount: 0, threshold: 5, windowHours: 24, triggered: false } },
  }),
  useListAdminUsers: () => api.users,
  useListMyComparisons: () => api.list,
  useLogout: () => ({ mutate: api.noop, isPending: false }),
  useUpdateAdminSettings: () => ({ mutate: api.noop, isPending: false }),
  useUpdateAdminUser: () => ({ mutate: api.noop, isPending: false }),
}));

afterEach(cleanup);

async function expectWcag22AaClean(container: HTMLElement): Promise<void> {
  const results = await axe.run(container, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
  });
  expect(results.violations).toEqual([]);
}

function renderWithQueryClient(element: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{element}</QueryClientProvider>);
}

describe("changed workspace screens", () => {
  it("renders the dashboard with accessible competitor controls and no axe violations", async () => {
    const { container } = renderWithQueryClient(<DashboardPage />);
    expect(screen.getByRole("spinbutton", { name: "Competitors" })).toBeTruthy();
    expect(screen.getByTestId("badge-provider").textContent).toContain("Live · Firecrawl");
    expect(screen.getByRole("heading", { name: /See the field clearly/ })).toBeTruthy();
    await expectWcag22AaClean(container);
  });

  it("renders admin settings with labelled maximum/default controls and no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = renderWithQueryClient(<AdminPage />);
    await user.click(screen.getByRole("button", { name: "Settings" }));
    expect(screen.getByRole("spinbutton", { name: /Maximum competitors/ })).toBeTruthy();
    expect(screen.getByRole("spinbutton", { name: /Default competitors/ })).toBeTruthy();
    await expectWcag22AaClean(container);
  });

  it("keeps the AI service account read-only and the AI email non-editable", async () => {
    const { container } = renderWithQueryClient(<AdminPage />);
    expect(screen.getByTestId("text-user-name-2").textContent).toContain("AI Service");
    expect(screen.getByText("Read-only")).toBeTruthy();
    expect(screen.getByTestId("text-ai-email-2").textContent).toBe("adminaibatch6@gmail.com");
    expect(screen.queryByRole("button", { name: /change ai email/i })).toBeNull();
    await expectWcag22AaClean(container);
  });
});
