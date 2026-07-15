# @qeet-notify/react

React hooks and drop-in components for the **Qeet Notify** in-app notification feed —
build a notification bell, an inbox panel, and live unread badges in the browser.

- **Live by default**: subscribes to the Server-Sent Events stream and refetches on
  each signal — no polling.
- **Batteries included, unstyled**: headless hooks (`useInbox`, `useNotificationStream`)
  plus dependency-free `Bell` / `Inbox` components you can drop in or fully restyle.
- **Browser-safe auth**: a short-lived subscriber token, never a tenant API key.
- Tiny — `react` is the only peer dependency; dual **ESM + CJS** with types.

```bash
npm install @qeet-notify/react
# or: pnpm add @qeet-notify/react
```

Requires React 18 or 19.

## Quick start

Wrap the part of your app that shows notifications, then drop in the bell:

```tsx
import { QeetNotifyProvider, Bell } from "@qeet-notify/react";

function AppShell() {
  return (
    <QeetNotifyProvider
      config={{
        tenantId: "ten_123",
        subscriberId: currentUser.id,
        getToken: () => session.inboxToken, // short-lived subscriber token
      }}
    >
      <header>
        <Bell />
      </header>
    </QeetNotifyProvider>
  );
}
```

Or build your own UI with the hook:

```tsx
import { useInbox } from "@qeet-notify/react";

function Inbox() {
  const { notifications, unreadCount, loading, markRead, markAllRead } = useInbox();
  if (loading) return <p>Loading…</p>;
  return (
    <>
      <button onClick={() => void markAllRead()}>Mark all read ({unreadCount})</button>
      <ul>
        {notifications.map((n) => (
          <li key={n.id} onClick={() => void markRead(n.id)}>
            <strong>{n.subject}</strong> {n.body}
          </li>
        ))}
      </ul>
    </>
  );
}
```

## Provider

```tsx
<QeetNotifyProvider
  config={{
    tenantId: "ten_123",               // required — scopes the inbox
    subscriberId: currentUser.id,      // required — the end user
    baseUrl: "https://notify.api.qeet.in", // streaming host (default); local dev http://localhost:8082
    getToken: () => session.inboxToken,    // subscriber token (Bearer)
    // token: "…",                          // or a static token
  }}
>
  {children}
</QeetNotifyProvider>
```

You can also pass a pre-built `client={new QeetNotifyClient(config)}`.

## Hooks

- **`useInbox({ enabled?, stream? })`** → `{ notifications, unreadCount, loading, error,
  connected, refetch, markRead, markAllRead }`. Fetches the feed, keeps it live over
  SSE, and updates optimistically. This is the main hook.
- **`useUnreadCount(opts?)`** → `{ unreadCount, loading, error, connected }`. Convenience
  for a badge-only use (fetches the feed under the hood).
- **`useNotificationStream({ enabled?, onSignal? })`** → `{ connected, error, lastSignal }`.
  Low-level SSE subscription if you want to react to signals yourself.
- **`useClient()`** → the underlying `QeetNotifyClient` (`listNotifications`, `markRead`,
  `streamUrl`).

## Components

- **`<Bell placement? maxItems? onNotificationClick? title? />`** — an icon button with
  an unread badge that opens a popover of recent notifications, with "Mark all read".
- **`<Inbox maxItems? onNotificationClick? renderItem? emptyLabel? />`** — a
  self-contained, scrollable list.
- **`<NotificationItem notification onClick? />`** — a single row (used by the above).

The built-in components ship with light inline styles and `qn-*` class hooks
(`qn-bell`, `qn-inbox`, `qn-item`) — restyle via those classes, or use `renderItem`
for full control. They intentionally have **no `@qeetrix/ui` dependency**; the
richer, design-system-styled bell used inside the Qeet Notify console lives there.

## Live stream (browser caveat)

The browser `EventSource` API cannot set request headers, so the SDK appends the
resolved subscriber token as an `access_token` query parameter and sends same-site
session cookies. Ensure your deployment accepts one of these for the stream endpoint,
and avoid logging full request URLs (they contain the token).

## Errors

Client calls reject with `ApiError` (`isUnauthorized`, `isForbidden`, `isNotFound`,
`isRateLimited`); hooks surface it as `error`.

## Versioning

Semantic Versioning. Pre-1.0, minor releases may include breaking changes — pin a
version and read [CHANGELOG.md](CHANGELOG.md).

## License

MIT — see [LICENSE](LICENSE).
# qeet-notify-react
