// A notification bell in a header, plus a custom inbox list built on the hook.
// Wrap your app in <QeetNotifyProvider> once, then use the components/hooks below it.
import { QeetNotifyProvider, Bell, useInbox } from "@qeet-notify/react";

export function App() {
  return (
    <QeetNotifyProvider
      config={{
        tenantId: "ten_123",
        subscriberId: "usr_9",
        baseUrl: "https://notify.api.qeet.in",
        getToken: () => localStorage.getItem("qeet_inbox_token") ?? undefined,
      }}
    >
      <header style={{ display: "flex", justifyContent: "flex-end", padding: 12 }}>
        <Bell onNotificationClick={(n) => n.actionUrl && (window.location.href = n.actionUrl)} />
      </header>
      <CustomInbox />
    </QeetNotifyProvider>
  );
}

// Prefer to build your own UI? Drive it entirely from `useInbox`.
function CustomInbox() {
  const { notifications, unreadCount, loading, error, connected, markRead, markAllRead } = useInbox();

  if (loading) return <p>Loading…</p>;
  if (error) return <p role="alert">Error: {error.message}</p>;

  return (
    <section>
      <h2>
        Inbox ({unreadCount} unread) — {connected ? "live" : "offline"}
      </h2>
      <button onClick={() => void markAllRead()} disabled={unreadCount === 0}>
        Mark all read
      </button>
      <ul>
        {notifications.map((n) => (
          <li key={n.id} style={{ fontWeight: n.read ? 400 : 700 }} onClick={() => void markRead(n.id)}>
            {n.subject ? <strong>{n.subject}: </strong> : null}
            {n.body}
          </li>
        ))}
      </ul>
    </section>
  );
}
