import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Bell, Inbox, NotificationItem, QeetNotifyClient, QeetNotifyProvider } from "@/index.js";
import type { NotificationRecord, QeetNotification } from "@/index.js";

function record(id: string, read: boolean): NotificationRecord {
  return { id, content: { subject: `Subject ${id}`, body: `Body ${id}` }, is_read: read, created_at: "2026-07-14T00:00:00Z" };
}

function makeFetch(feed: NotificationRecord[]): typeof fetch {
  return (async (_url: string | URL | Request, init?: RequestInit) => {
    if ((init?.method ?? "GET").toUpperCase() === "PATCH") return new Response(`{"status":"ok"}`, { status: 200 });
    return new Response(JSON.stringify({ notifications: feed }), { status: 200 });
  }) as unknown as typeof fetch;
}

function renderWithProvider(ui: ReactNode, feed: NotificationRecord[]) {
  const client = new QeetNotifyClient({ baseUrl: "http://api.test", tenantId: "t", subscriberId: "u", token: "j", fetch: makeFetch(feed) });
  return render(<QeetNotifyProvider client={client}>{ui}</QeetNotifyProvider>);
}

describe("NotificationItem", () => {
  it("renders subject, body and relative time", () => {
    const n: QeetNotification = {
      id: "n1",
      subject: "Payment received",
      body: "₹500 credited",
      read: false,
      createdAt: new Date().toISOString(),
      raw: record("n1", false),
    };
    render(<NotificationItem notification={n} />);
    expect(screen.getByText("Payment received")).toBeInTheDocument();
    expect(screen.getByText("₹500 credited")).toBeInTheDocument();
    expect(screen.getByText("now")).toBeInTheDocument();
  });
});

describe("Inbox", () => {
  it("renders notifications after load", async () => {
    renderWithProvider(<Inbox />, [record("a", false), record("b", true)]);
    await waitFor(() => expect(screen.getByText("Subject a")).toBeInTheDocument());
    expect(screen.getByText("Subject b")).toBeInTheDocument();
  });

  it("shows the empty state when there are none", async () => {
    renderWithProvider(<Inbox emptyLabel="Nothing here" />, []);
    await waitFor(() => expect(screen.getByText("Nothing here")).toBeInTheDocument());
  });
});

describe("Bell", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows the unread badge and opens a popover with items", async () => {
    renderWithProvider(<Bell />, [record("a", false), record("b", false)]);
    // Unread badge.
    await waitFor(() => expect(screen.getByText("2")).toBeInTheDocument());
    // Popover is closed initially.
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    // Open it.
    fireEvent.click(screen.getByRole("button", { name: /notifications/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Subject a")).toBeInTheDocument();
    expect(screen.getByText("Mark all read")).toBeInTheDocument();
  });
});
