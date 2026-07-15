import type { CSSProperties } from "react";
import type { QeetNotification } from "@/types.js";
import { relativeTime } from "./format.js";

export interface NotificationItemProps {
  notification: QeetNotification;
  onClick?: (notification: QeetNotification) => void;
  /** Appended to the built-in class name for external styling. */
  className?: string;
}

const rowStyle: CSSProperties = {
  display: "flex",
  gap: "10px",
  alignItems: "flex-start",
  width: "100%",
  padding: "12px 16px",
  border: "none",
  borderBottom: "1px solid rgba(0,0,0,0.06)",
  background: "transparent",
  textAlign: "left",
  cursor: "pointer",
  font: "inherit",
  color: "inherit",
};

const unreadRowStyle: CSSProperties = { ...rowStyle, background: "rgba(59,130,246,0.06)" };

const dotStyle: CSSProperties = {
  marginTop: "6px",
  width: "8px",
  height: "8px",
  borderRadius: "9999px",
  background: "#3b82f6",
  flexShrink: 0,
};

const dotSpacerStyle: CSSProperties = { marginTop: "6px", width: "8px", height: "8px", flexShrink: 0 };

const bodyStyle: CSSProperties = { minWidth: 0, flex: 1 };
const subjectStyle: CSSProperties = { margin: 0, fontSize: "14px", fontWeight: 600, lineHeight: 1.3 };
const textStyle: CSSProperties = { margin: "2px 0 0", fontSize: "13px", opacity: 0.75, lineHeight: 1.4 };
const timeStyle: CSSProperties = { marginLeft: "8px", fontSize: "12px", opacity: 0.5, flexShrink: 0 };

/** A single notification row. Unread items show a dot and a tinted background. */
export function NotificationItem({ notification, onClick, className }: NotificationItemProps) {
  return (
    <button
      type="button"
      className={["qn-item", className].filter(Boolean).join(" ")}
      style={notification.read ? rowStyle : unreadRowStyle}
      onClick={() => onClick?.(notification)}
      data-read={notification.read}
    >
      <span aria-hidden="true" style={notification.read ? dotSpacerStyle : dotStyle} />
      <span style={bodyStyle}>
        {notification.subject ? <p style={subjectStyle}>{notification.subject}</p> : null}
        {notification.body ? <p style={textStyle}>{notification.body}</p> : null}
      </span>
      <time style={timeStyle} dateTime={notification.createdAt}>
        {relativeTime(notification.createdAt)}
      </time>
    </button>
  );
}
