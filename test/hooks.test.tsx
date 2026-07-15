import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QeetNotifyClient, QeetNotifyProvider, useInbox, useUnreadCount } from "@/index.js";
import type { NotificationRecord } from "@/index.js";

function record(id: string, read: boolean): NotificationRecord {
  return { id, content: { subject: `S ${id}`, body: `B ${id}` }, is_read: read, created_at: "2026-07-14T00:00:00Z" };
}

/** A fetch that serves a mutable feed for GETs and 200 for PATCH reads. */
function makeFetch(feed: () => NotificationRecord[]): typeof fetch {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    const method = (init?.method ?? "GET").toUpperCase();
    if (method === "PATCH") return new Response(`{"status":"ok"}`, { status: 200 });
    return new Response(JSON.stringify({ notifications: feed() }), { status: 200 });
  }) as unknown as typeof fetch;
}

function client(fetchImpl: typeof fetch): QeetNotifyClient {
  return new QeetNotifyClient({ baseUrl: "http://api.test", tenantId: "t", subscriberId: "u", token: "jwt", fetch: fetchImpl });
}

function wrapper(c: QeetNotifyClient) {
  return ({ children }: { children: ReactNode }) => <QeetNotifyProvider client={c}>{children}</QeetNotifyProvider>;
}

// A minimal EventSource mock so the stream can be exercised in jsdom.
class MockEventSource {
  static last: MockEventSource | undefined;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  closed = false;
  constructor(readonly url: string) {
    MockEventSource.last = this;
    queueMicrotask(() => this.onopen?.());
  }
  emit(data: string) {
    this.onmessage?.({ data });
  }
  close() {
    this.closed = true;
  }
}

describe("useInbox", () => {
  afterEach(() => {
    MockEventSource.last = undefined;
    vi.unstubAllGlobals();
  });

  it("loads the feed and computes the unread count", async () => {
    const c = client(makeFetch(() => [record("n1", false), record("n2", true)]));
    const { result } = renderHook(() => useInbox({ stream: false }), { wrapper: wrapper(c) });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.notifications).toHaveLength(2);
    expect(result.current.unreadCount).toBe(1);
  });

  it("markRead optimistically flips the read state", async () => {
    const c = client(makeFetch(() => [record("n1", false)]));
    const { result } = renderHook(() => useInbox({ stream: false }), { wrapper: wrapper(c) });
    await waitFor(() => expect(result.current.unreadCount).toBe(1));

    await act(async () => {
      await result.current.markRead("n1");
    });
    expect(result.current.unreadCount).toBe(0);
    expect(result.current.notifications[0]?.read).toBe(true);
  });

  it("refetches the feed when an SSE signal arrives", async () => {
    vi.stubGlobal("EventSource", MockEventSource as unknown as typeof EventSource);
    let feed: NotificationRecord[] = [record("n1", false)];
    const c = client(makeFetch(() => feed));
    const { result } = renderHook(() => useInbox(), { wrapper: wrapper(c) });

    await waitFor(() => expect(result.current.notifications).toHaveLength(1));
    await waitFor(() => expect(MockEventSource.last).toBeDefined());
    await waitFor(() => expect(result.current.connected).toBe(true));

    feed = [record("n1", false), record("n2", false)];
    await act(async () => {
      MockEventSource.last!.emit(`{"notification_id":"n2","tenant_id":"t"}`);
    });

    await waitFor(() => expect(result.current.notifications).toHaveLength(2));
    expect(result.current.unreadCount).toBe(2);
  });

  it("closes the stream on unmount", async () => {
    vi.stubGlobal("EventSource", MockEventSource as unknown as typeof EventSource);
    const c = client(makeFetch(() => []));
    const { unmount } = renderHook(() => useInbox(), { wrapper: wrapper(c) });
    await waitFor(() => expect(MockEventSource.last).toBeDefined());
    unmount();
    expect(MockEventSource.last!.closed).toBe(true);
  });

  it("useUnreadCount exposes just the count", async () => {
    const c = client(makeFetch(() => [record("n1", false), record("n2", false)]));
    const { result } = renderHook(() => useUnreadCount({ stream: false }), { wrapper: wrapper(c) });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.unreadCount).toBe(2);
  });

  it("throws when used outside a provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useInbox({ stream: false }))).toThrow(/QeetNotifyProvider/);
    spy.mockRestore();
  });
});
