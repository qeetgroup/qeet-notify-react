/**
 * Configures the browser in-app inbox client. It talks to the Qeet Notify
 * streaming host, scoped to a single `tenantId` + `subscriberId` (the signed-in
 * end user whose inbox is being rendered).
 *
 * Authenticate with a **short-lived subscriber token** minted by your backend
 * (`token`/`getToken`) — never a tenant API key in the browser. The token is sent
 * as a Bearer header on fetch calls and, because the browser `EventSource` API
 * cannot set headers, appended as an `access_token` query param on the SSE URL.
 */
export interface QeetNotifyClientConfig {
  /** Tenant that owns the subscriber. Required — it scopes every inbox route. */
  tenantId: string;
  /** The end user whose inbox this is. Required. */
  subscriberId: string;
  /** In-app streaming host. Default `https://notify.api.qeet.in`; local dev is `http://localhost:8082`. */
  baseUrl?: string;
  /** A short-lived subscriber token (Bearer). */
  token?: string;
  /** Dynamic token source, resolved before each request/connection (overrides `token`). */
  getToken?: () => string | undefined | Promise<string | undefined>;
  /** Override the fetch implementation (mainly for tests). */
  fetch?: typeof fetch;
}
