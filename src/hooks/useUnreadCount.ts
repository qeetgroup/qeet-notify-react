import { useInbox, type UseInboxOptions } from "./useInbox.js";

export interface UseUnreadCountResult {
  unreadCount: number;
  loading: boolean;
  error?: Error;
  connected: boolean;
}

/**
 * Convenience over `useInbox` for the common "just show a badge" case. It fetches
 * the feed under the hood (the API has no dedicated count endpoint) and keeps the
 * count live over the SSE stream. If you also render the list, call `useInbox`
 * directly and read its `unreadCount` instead of using both.
 */
export function useUnreadCount(options: UseInboxOptions = {}): UseUnreadCountResult {
  const { unreadCount, loading, error, connected } = useInbox(options);
  return { unreadCount, loading, error, connected };
}
