import { describe, expect, it } from "vitest";
import { ApiError, QeetNotifyClient } from "@/index.js";

interface Cap {
  url?: string;
  init?: RequestInit;
}

function mockFetch(status: number, body: string, cap: Cap): typeof fetch {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    cap.url = String(url);
    cap.init = init;
    return new Response(body, { status, headers: { "x-request-id": "req_test" } });
  }) as unknown as typeof fetch;
}

const base = { baseUrl: "http://api.test", tenantId: "ten_1", subscriberId: "usr_9" };

describe("QeetNotifyClient", () => {
  it("requires tenantId and subscriberId", () => {
    expect(() => new QeetNotifyClient({ tenantId: "", subscriberId: "x" })).toThrow(/tenantId/);
    expect(() => new QeetNotifyClient({ tenantId: "x", subscriberId: "" })).toThrow(/subscriberId/);
  });

  it("lists notifications, unwrapping the envelope and sending the Bearer token", async () => {
    const cap: Cap = {};
    const body = `{"notifications":[{"id":"n1","content":{"subject":"Hi","body":"there"},"is_read":false,"created_at":"2026-07-14T00:00:00Z"}]}`;
    const client = new QeetNotifyClient({ ...base, token: "sub.jwt", fetch: mockFetch(200, body, cap) });
    const items = await client.listNotifications();
    expect(cap.url).toBe("http://api.test/v1/tenants/ten_1/subscribers/usr_9/notifications");
    expect((cap.init?.headers as Record<string, string>)["authorization"]).toBe("Bearer sub.jwt");
    expect(items).toHaveLength(1);
    expect(items[0]?.id).toBe("n1");
  });

  it("marks a notification read via PATCH", async () => {
    const cap: Cap = {};
    const client = new QeetNotifyClient({ ...base, fetch: mockFetch(200, `{"status":"ok"}`, cap) });
    await client.markRead("n1");
    expect(cap.init?.method).toBe("PATCH");
    expect(cap.url).toBe("http://api.test/v1/tenants/ten_1/notifications/n1/read");
  });

  it("throws a typed ApiError on failure", async () => {
    const cap: Cap = {};
    const client = new QeetNotifyClient({ ...base, fetch: mockFetch(404, `{"error":"not found"}`, cap) });
    await expect(client.markRead("nope")).rejects.toMatchObject({ status: 404, message: "not found" });
    try {
      await client.markRead("nope");
    } catch (e) {
      expect(e).toBeInstanceOf(ApiError);
      expect((e as ApiError).isNotFound()).toBe(true);
    }
  });

  it("builds the SSE stream URL with the access_token", () => {
    const client = new QeetNotifyClient(base);
    const url = client.streamUrl("sub.jwt");
    expect(url).toBe("http://api.test/v1/tenants/ten_1/subscribers/usr_9/stream?access_token=sub.jwt");
  });
});
