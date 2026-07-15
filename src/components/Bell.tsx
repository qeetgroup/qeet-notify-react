import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInbox } from "@/hooks/useInbox.js";
import type { QeetNotification } from "@/types.js";
import { BellIcon } from "./icons.js";
import { NotificationItem } from "./NotificationItem.js";

export interface BellProps {
  /** Which side of the trigger the popover aligns to. Default "right". */
  placement?: "left" | "right";
  /** Cap the number of rows rendered. Default 20. */
  maxItems?: number;
  /** Called when a row is clicked (after the read state is updated). */
  onNotificationClick?: (notification: QeetNotification) => void;
  /** Mark a notification read when it is clicked. Default true. */
  markReadOnClick?: boolean;
  /** Popover heading. Default "Notifications". */
  title?: ReactNode;
  /** Appended to the built-in class name for external styling. */
  className?: string;
}

const triggerWrapStyle: CSSProperties = { position: "relative", display: "inline-flex" };
const triggerStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "36px",
  height: "36px",
  fontSize: "20px",
  border: "none",
  borderRadius: "8px",
  background: "transparent",
  color: "inherit",
  cursor: "pointer",
};
const badgeStyle: CSSProperties = {
  position: "absolute",
  top: "-2px",
  right: "-2px",
  minWidth: "18px",
  height: "18px",
  padding: "0 5px",
  borderRadius: "9999px",
  background: "#ef4444",
  color: "#fff",
  fontSize: "11px",
  fontWeight: 600,
  lineHeight: "18px",
  textAlign: "center",
};
const popoverStyle: CSSProperties = {
  position: "absolute",
  top: "calc(100% + 8px)",
  width: "320px",
  maxWidth: "calc(100vw - 32px)",
  background: "#fff",
  color: "#111827",
  border: "1px solid rgba(0,0,0,0.1)",
  borderRadius: "12px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
  overflow: "hidden",
  zIndex: 50,
};
const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "12px 16px",
  borderBottom: "1px solid rgba(0,0,0,0.08)",
  fontSize: "14px",
  fontWeight: 600,
};
const markAllStyle: CSSProperties = {
  marginLeft: "auto",
  border: "none",
  background: "transparent",
  color: "#3b82f6",
  fontSize: "12px",
  fontWeight: 600,
  cursor: "pointer",
  padding: 0,
};
const stateStyle: CSSProperties = { padding: "32px 16px", textAlign: "center", fontSize: "14px", opacity: 0.6 };

/**
 * A drop-in notification bell: an icon button with an unread badge that opens a
 * popover listing recent notifications. Renders and live-updates a single feed via
 * `useInbox`, so it must be inside a `<QeetNotifyProvider>`.
 */
export function Bell({
  placement = "right",
  maxItems = 20,
  onNotificationClick,
  markReadOnClick = true,
  title = "Notifications",
  className,
}: BellProps) {
  const { notifications, unreadCount, loading, error, markRead, markAllRead } = useInbox();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleClick = (n: QeetNotification) => {
    if (markReadOnClick && !n.read) void markRead(n.id);
    onNotificationClick?.(n);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={["qn-bell", className].filter(Boolean).join(" ")} style={triggerWrapStyle}>
      <button
        type="button"
        style={triggerStyle}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <BellIcon />
      </button>
      {unreadCount > 0 ? (
        <span style={badgeStyle} aria-hidden="true">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      ) : null}

      {open ? (
        <div role="dialog" aria-label={typeof title === "string" ? title : "Notifications"} style={{ ...popoverStyle, [placement]: 0 }}>
          <div style={headerStyle}>
            <span>{title}</span>
            {unreadCount > 0 ? (
              <button type="button" style={markAllStyle} onClick={() => void markAllRead()}>
                Mark all read
              </button>
            ) : null}
          </div>
          {loading && notifications.length === 0 ? (
            <div style={stateStyle}>Loading…</div>
          ) : error && notifications.length === 0 ? (
            <div style={stateStyle} role="alert">
              {error.message}
            </div>
          ) : notifications.length === 0 ? (
            <div style={stateStyle}>You&apos;re all caught up.</div>
          ) : (
            <div style={{ maxHeight: "420px", overflowY: "auto" }}>
              {notifications.slice(0, maxItems).map((n) => (
                <NotificationItem key={n.id} notification={n} onClick={handleClick} />
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
