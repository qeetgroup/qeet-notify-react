import type { CSSProperties, ReactNode } from "react";
import { useInbox } from "@/hooks/useInbox.js";
import type { QeetNotification } from "@/types.js";
import { NotificationItem } from "./NotificationItem.js";

export interface InboxProps {
  /** Cap the number of rows rendered. Default 20. */
  maxItems?: number;
  /** Called when a row is clicked (after the read state is updated). */
  onNotificationClick?: (notification: QeetNotification) => void;
  /** Mark a notification read when it is clicked. Default true. */
  markReadOnClick?: boolean;
  /** Shown when there are no notifications. */
  emptyLabel?: ReactNode;
  /** Override the row rendering entirely. */
  renderItem?: (notification: QeetNotification) => ReactNode;
  /** Appended to the built-in class name for external styling. */
  className?: string;
}

const listStyle: CSSProperties = { display: "flex", flexDirection: "column", maxHeight: "480px", overflowY: "auto" };
const stateStyle: CSSProperties = { padding: "32px 16px", textAlign: "center", fontSize: "14px", opacity: 0.6 };

/**
 * A self-contained inbox list. Fetches and live-updates the feed via `useInbox`,
 * so it must be rendered inside a `<QeetNotifyProvider>`. Bring your own header/
 * chrome, or use `<Bell>` for a drop-in bell + popover.
 */
export function Inbox({
  maxItems = 20,
  onNotificationClick,
  markReadOnClick = true,
  emptyLabel = "You're all caught up.",
  renderItem,
  className,
}: InboxProps) {
  const { notifications, loading, error, markRead } = useInbox();

  const handleClick = (n: QeetNotification) => {
    if (markReadOnClick && !n.read) void markRead(n.id);
    onNotificationClick?.(n);
  };

  const wrapperClass = ["qn-inbox", className].filter(Boolean).join(" ");

  if (loading && notifications.length === 0) {
    return (
      <div className={wrapperClass} style={stateStyle}>
        Loading…
      </div>
    );
  }
  if (error && notifications.length === 0) {
    return (
      <div className={wrapperClass} style={stateStyle} role="alert">
        {error.message}
      </div>
    );
  }
  if (notifications.length === 0) {
    return (
      <div className={wrapperClass} style={stateStyle}>
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className={wrapperClass} style={listStyle}>
      {notifications.slice(0, maxItems).map((n) =>
        renderItem ? (
          <div key={n.id} onClick={() => handleClick(n)}>
            {renderItem(n)}
          </div>
        ) : (
          <NotificationItem key={n.id} notification={n} onClick={handleClick} />
        ),
      )}
    </div>
  );
}
