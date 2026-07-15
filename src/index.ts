export { QeetNotifyClient, QeetNotifyProvider, QeetNotifyContext } from "./client/index.js";
export type { QeetNotifyClientConfig, QeetNotifyProviderProps } from "./client/index.js";

export { useClient, useInbox, useNotificationStream, useUnreadCount } from "./hooks/index.js";
export type {
  UseInboxOptions,
  UseInboxResult,
  UseNotificationStreamOptions,
  UseNotificationStreamResult,
  UseUnreadCountResult,
} from "./hooks/index.js";

export { Bell, Inbox, NotificationItem, relativeTime } from "./components/index.js";
export type { BellProps, InboxProps, NotificationItemProps } from "./components/index.js";

export { ApiError } from "./errors.js";
export { normalizeNotification } from "./types.js";
export type { NotificationRecord, NotificationContent, NotificationFeed, QeetNotification, StreamSignal } from "./types.js";
export { VERSION } from "./version.js";
