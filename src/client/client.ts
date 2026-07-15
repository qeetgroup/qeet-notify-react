import { ApiError } from "@/errors.js";
import type { NotificationFeed, NotificationRecord } from "@/types.js";
import type { QeetNotifyClientConfig } from "./config.js";

const DEFAULT_BASE_URL = "https://notify.api.qeet.in";

/**
 * A browser client for the Qeet Notify in-app inbox: read the feed, mark items
 * read, and build the live SSE stream URL. Every method rejects with an
 * `ApiError` on failure. Construct one directly, or let `QeetNotifyProvider` build
 * and share it.
 */
export class QeetNotifyClient {
  private readonly baseUrl: string;
  private readonly cfg: QeetNotifyClientConfig;
  private readonly fetchImpl: typeof fetch;

  constructor(cfg: QeetNotifyClientConfig) {
    if (!cfg.tenantId) throw new Error("QeetNotifyClient: config.tenantId is required");
    if (!cfg.subscriberId) throw new Error("QeetNotifyClient: config.subscriberId is required");
    this.cfg = cfg;
    this.baseUrl = (cfg.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.fetchImpl = cfg.fetch ?? globalThis.fetch.bind(globalThis);
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  get tenantId(): string {
    return this.cfg.tenantId;
  }

  get subscriberId(): string {
    return this.cfg.subscriberId;
  }

  /** Resolves the current subscriber token (from `getToken` or `token`). */
  async resolveToken(): Promise<string | undefined> {
    if (this.cfg.getToken) return this.cfg.getToken();
    return this.cfg.token;
  }

  private async authHeaders(): Promise<Record<string, string>> {
    const token = await this.resolveToken();
    return token ? { authorization: `Bearer ${token}` } : {};
  }

  private async request<T>(method: string, path: string): Promise<T> {
    const res = await this.fetchImpl(this.baseUrl + path, {
      method,
      headers: { accept: "application/json", ...(await this.authHeaders()) },
      credentials: "include",
    });
    const requestId = res.headers.get("x-request-id") ?? undefined;
    const text = await res.text();
    if (res.status >= 300) {
      let code = "";
      let message = "";
      try {
        const env = JSON.parse(text) as { error?: unknown };
        if (typeof env.error === "string") message = env.error;
        else if (env.error && typeof env.error === "object") {
          const e = env.error as { code?: string; message?: string };
          code = e.code ?? "";
          message = e.message ?? "";
        }
      } catch {
        // non-JSON body
      }
      throw new ApiError({
        status: res.status,
        code: code || `http_${res.status}`,
        message: message || `request failed with status ${res.status}`,
        requestId,
      });
    }
    return (text ? JSON.parse(text) : undefined) as T;
  }

  /** Fetches the subscriber's in-app feed, newest first (`GET …/notifications`). */
  async listNotifications(): Promise<NotificationRecord[]> {
    const feed = await this.request<NotificationFeed>(
      "GET",
      `/v1/tenants/${enc(this.tenantId)}/subscribers/${enc(this.subscriberId)}/notifications`,
    );
    return feed?.notifications ?? [];
  }

  /** Marks a single notification read (`PATCH …/notifications/{id}/read`). */
  async markRead(notificationId: string): Promise<void> {
    await this.request<void>("PATCH", `/v1/tenants/${enc(this.tenantId)}/notifications/${enc(notificationId)}/read`);
  }

  /**
   * Builds the SSE stream URL for this subscriber. The browser `EventSource` API
   * cannot set headers, so a resolved subscriber token is appended as an
   * `access_token` query param; same-site session cookies are sent automatically.
   */
  streamUrl(token?: string): string {
    const u = new URL(`/v1/tenants/${enc(this.tenantId)}/subscribers/${enc(this.subscriberId)}/stream`, this.baseUrl + "/");
    if (token) u.searchParams.set("access_token", token);
    return u.toString();
  }
}

function enc(segment: string): string {
  return encodeURIComponent(segment);
}
