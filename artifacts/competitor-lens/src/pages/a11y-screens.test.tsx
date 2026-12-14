import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminPage from "./admin";
import DashboardPage from "./dashboard";
import ConsentPage from "./consent";
import { LegalDocumentLinks } from "@/components/legal-documents";

const api = vi.hoisted(() => {
  const noop = () => undefined;
  const consentMutate = (_variables: unknown, options?: { onSuccess?: (result: { success: boolean; decision: "accept" | "decline"; redirectTo: string }) => void }) => {
    void options?.onSuccess?.({ success: true, decision: "decline", redirectTo: "/" });
  };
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
  const consentSession = {
    data: {
      user: { id: 4, name: "Morgan Lee", email: "morgan@example.invalid", avatarUrl: null, role: "user", status: "approved" },
      canAccess: false,
      consentRequired: true,
      pnVersion: 1,
      pnAcceptedAt: "2025-01-10T00:00:00.000Z",
      tcVersion: 1,
      tcAcceptedAt: "2025-01-10T00:00:00.000Z",
      latestPnVersion: 2,
      latestTcVersion: 2,
    },
    isLoading: false,
    isSuccess: true,
    isError: false,
    isFetching: false,
    refetch: noop,
  };
  const activeDocs = { data: { documents: [
    { type: "privacy_notice", version: 2, content: "# Privacy Notice\n\nWe protect workspace information.", createdAt: "2025-04-12T00:00:00.000Z" },
    { type: "terms_conditions", version: 2, content: "# Terms & Conditions\n\nUse this service responsibly.", createdAt: "2025-04-12T00:00:00.000Z" },
  ] }, isLoading: false, isError: false, isFetching: false, refetch: noop };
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
  return { session, consentSession, activeDocs, settings, list, users, adminSettings, noop, consentMutate };
});

vi.mock("@workspace/api-client-react", () => ({
  getGetAdminComparisonQueryKey: () => ["admin-comparison"],
  getGetAdminSettingsQueryKey: () => ["admin-settings"],
  getGetComparisonSettingsQueryKey: () => ["settings"],
  getGetCurrentUserQueryKey: () => ["current-user"],
  getGetActiveLegalDocumentsQueryKey: () => ["active-legal"],
  getListAdminLegalDocumentsQueryKey: () => ["admin-legal"],
  getListAdminConsentEventsQueryKey: () => ["consent-events"],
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
  useGetCurrentUser: () => window.location.pathname === "/consent" ? api.consentSession : api.session,
  useGetActiveLegalDocuments: () => api.activeDocs,
  useSubmitLegalConsent: () => ({ mutate: api.consentMutate, isPending: false, isError: false }),
  useListAdminLegalDocuments: () => ({ data: { documents: [] }, isLoading: false, isError: false, isFetching: false, refetch: api.noop }),
  useListAdminConsentEvents: () => ({ data: { items: [], total: 0, limit: 20, offset: 0 }, isLoading: false, isError: false, isFetching: false, refetch: api.noop }),
  usePublishAdminLegalDocument: () => ({ mutate: api.noop, isPending: false }),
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

afterEach(() => {
  cleanup();
  window.history.replaceState({}, "", "/");
});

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
  it("renders the mandatory consent dialog accessibly with updated-version notice", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/consent");
    const { container } = renderWithQueryClient(<ConsentPage />);
    expect(screen.getByRole("dialog", { name: "Privacy Notice and Terms & Conditions" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Privacy Notice (v2)" })).toBeTruthy();
    expect(screen.getByText("We've updated these documents since you last accepted them.")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog", { name: "Privacy Notice and Terms & Conditions" })).toBeTruthy();
    await expectWcag22AaClean(container);
  });

  it("records a decline and offers only the specified review or sign-out choices", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/consent");
    renderWithQueryClient(<ConsentPage />);
    await user.click(screen.getByRole("button", { name: "Decline" }));
    expect(await screen.findByRole("dialog", { name: "Please note" })).toBeTruthy();
    expect(screen.getByText("You need to accept the Privacy Notice and Terms & Conditions to continue using this service.")).toBeTruthy();
    expect(screen.getByText("If you choose not to accept, you won't be able to proceed. You can review the documents and make your decision at any time.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Review documents" }));
    expect(screen.getByRole("dialog", { name: "Privacy Notice and Terms & Conditions" })).toBeTruthy();
  });

  it("renders the read-only legal document modal with versioned content and no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = renderWithQueryClient(<LegalDocumentLinks />);
    await user.click(await screen.findByRole("button", { name: /Privacy Notice v2/ }));
    expect(screen.getByRole("dialog", { name: /Privacy Notice/ })).toBeTruthy();
    expect(screen.getByText("Published 12 April 2025")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    await expectWcag22AaClean(container);
  });

  it("shows both legal links in the account menu and returns focus after viewing", async () => {
    const user = userEvent.setup();
    const { container } = renderWithQueryClient(<DashboardPage />);
    await user.click(screen.getByRole("button", { name: /Ada Admin/ }));
    const privacyLink = screen.getByRole("button", { name: /Privacy Notice v2/ });
    const termsLink = screen.getByRole("button", { name: /Terms & Conditions v2/ });
    expect(privacyLink).toBeTruthy();
    expect(termsLink).toBeTruthy();
    await user.click(privacyLink);
    expect(screen.getByRole("dialog", { name: /Privacy Notice/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(document.activeElement).toBe(privacyLink));
    await user.click(termsLink);
    expect(screen.getByRole("dialog", { name: /Terms & Conditions/ })).toBeTruthy();
    await expectWcag22AaClean(container);
  });

  it("requires confirmation before publishing and scans the legal admin tab", async () => {
    const user = userEvent.setup();
    const { container } = renderWithQueryClient(<AdminPage />);
    await user.click(screen.getByRole("button", { name: "Legal documents" }));
    await user.type(screen.getByRole("textbox", { name: /Markdown content/ }), "# Revised terms");
    await user.click(screen.getByRole("button", { name: "Publish version" }));
    expect(screen.getByRole("alertdialog", { name: "Confirm publication" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Confirm publish" })).toBeTruthy();
    await expectWcag22AaClean(container);
  });

  it("renders the dashboard with accessible competitor controls and no axe violations", async () => {
    const { container } = renderWithQueryClient(<DashboardPage />);
    expect(screen.getByRole("spinbutton", { name: "Competitors" })).toBeTruthy();
    expect(screen.getByTestId("badge-provider").textContent).toContain("Live · Firecrawl");
    expect(screen.getByRole("heading", { name: /See the field clearly/ })).toBeTruthy();
    await expectWcag22AaClean(container);
  });

  it("labels Gemini as the analysis provider rather than a demo search provider", async () => {
    const previousProvider = api.settings.data.provider;
    api.settings.data.provider = "gemini";
    try {
      renderWithQueryClient(<DashboardPage />);
      expect(screen.getByTestId("badge-provider").textContent).toContain("Gemini analysis");
      expect(screen.getByTestId("badge-provider").textContent).not.toContain("Demo");
    } finally {
      api.settings.data.provider = previousProvider;
    }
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
