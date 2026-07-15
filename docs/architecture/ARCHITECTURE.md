# Architecture

The Qeet Notify React SDK is a small, browser-side layer for rendering a subscriber's
in-app notification feed. `react` is a peer dependency; there are no runtime
dependencies.

## Shape

```
<QeetNotifyProvider>  →  QeetNotifyClient (fetch + SSE URL, in-app streaming host)
   ├── hooks:      useInbox · useUnreadCount · useNotificationStream · useClient
   └── components: Bell · Inbox · NotificationItem  (built on useInbox)
```

`QeetNotifyProvider` builds (or accepts) a `QeetNotifyClient` and shares it via
context. Hooks read the client with `useClient()`; the components are thin wrappers
over `useInbox`.

## The in-app inbox contract

The client is scoped to one `tenantId` + `subscriberId` and talks to the streaming
host (`:8082` locally). Three endpoints:

- `GET  /v1/tenants/{tenantId}/subscribers/{subscriberId}/notifications` — the feed,
  `{ notifications: NotificationRecord[] }`, newest first.
- `PATCH /v1/tenants/{tenantId}/notifications/{id}/read` — mark one read.
- `GET  /v1/tenants/{tenantId}/subscribers/{subscriberId}/stream` — Server-Sent
  Events. Each `data:` frame is a small `StreamSignal` (`{ notification_id, tenant_id }`)
  — a "something changed" nudge, not a full payload. Keep-alive comments are ignored.

## Design decisions

- **Signal, then refetch.** The stream carries only identifiers, so `useInbox`
  refetches the feed on each signal rather than trying to merge partial frames. This
  keeps the client authoritative and trivially correct across reconnects.
- **Optimistic reads.** `markRead` / `markAllRead` flip local state immediately and
  roll back (or refetch) on failure. There is no bulk endpoint, so `markAllRead`
  fans out one PATCH per unread item.
- **Subscriber token, cookies for the stream.** Authenticate with a short-lived
  subscriber token (`token`/`getToken`). Since the browser `EventSource` API can't set
  headers, the token is appended as an `access_token` query param and same-site
  session cookies are sent automatically.
- **Dependency-free components.** `Bell` / `Inbox` use light inline styles and `qn-*`
  class hooks — no `@qeetrix/ui`, so the package installs cleanly for external teams.
  Consumers restyle via classes or `renderItem`; the design-system-styled bell lives
  in the console.
- **Normalization.** `normalizeNotification` maps the free-form `content` (subject/
  body/action_url/image_url, with fallbacks) onto the `QeetNotification` shape the
  components render; the raw record is preserved on `.raw`.
- **Path alias.** Source uses `@/*` → `src/*` (resolved by Vite/esbuild at build time
  and inlined; it never appears in `dist`).
