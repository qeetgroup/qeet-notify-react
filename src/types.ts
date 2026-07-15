/**
 * The rendered in-app payload stored on a notification. It is free-form JSON, but
 * these keys are the conventional ones the built-in components understand. Extra
 * keys are preserved and available for custom rendering.
 */
export interface NotificationContent {
  subject?: string;
  body?: string;
  /** Deep-link opened when the notification is clicked. */
  action_url?: string;
  /** Optional avatar/thumbnail rendered alongside the item. */
  image_url?: string;
  [key: string]: unknown;
}

/**
 * A raw in-app notification exactly as returned by the feed endpoint
 * (`GET …/notifications`).
 */
export interface NotificationRecord {
  id: string;
  content: NotificationContent;
  is_read: boolean;
  /** RFC 3339 timestamp. */
  created_at: string;
}

/** The feed endpoint envelope. */
export interface NotificationFeed {
  notifications: NotificationRecord[];
}

/**
 * A UI-normalized notification: the shape returned by `useInbox` and consumed by
 * the built-in `Inbox` / `Bell` components. The original record is kept on `raw`
 * for custom rendering.
 */
export interface QeetNotification {
  id: string;
  subject?: string;
  body: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
  imageUrl?: string;
  /** The untouched feed record this was normalized from. */
  raw: NotificationRecord;
}

/**
 * The lightweight fan-out frame pushed over the SSE stream when something changes
 * for the subscriber. It carries only identifiers — clients treat it as a
 * "refetch the feed" signal rather than a full notification.
 */
export interface StreamSignal {
  notification_id: string;
  tenant_id: string;
}

/**
 * Normalizes a raw feed record into the UI shape. Exported so callers building
 * their own UI on top of the client can reuse the same conventions.
 */
export function normalizeNotification(record: NotificationRecord): QeetNotification {
  const content = record.content ?? {};
  const str = (v: unknown): string | undefined => (typeof v === "string" && v.length > 0 ? v : undefined);
  return {
    id: record.id,
    subject: str(content.subject) ?? str(content.title),
    body: str(content.body) ?? str(content.text) ?? str(content.message) ?? "",
    read: Boolean(record.is_read),
    createdAt: record.created_at,
    actionUrl: str(content.action_url) ?? str(content.url),
    imageUrl: str(content.image_url) ?? str(content.icon_url),
    raw: record,
  };
}
