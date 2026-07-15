import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { normalizeNotification, type QeetNotification } from "@/types.js";
import { useClient } from "./useClient.js";
import { useNotificationStream } from "./useNotificationStream.js";

export interface UseInboxOptions {
  /** When false, the feed is not fetched and no stream is opened. Default true. */
  enabled?: boolean;
  /** Subscribe to the live SSE stream and refetch on each signal. Default true. */
  stream?: boolean;
}

export interface UseInboxResult {
  /** The subscriber's notifications, newest first. */
  notifications: QeetNotification[];
  /** Count of unread notifications. */
  unreadCount: number;
  loading: boolean;
  error?: Error;
  /** Whether the live SSE stream is currently connected. */
  connected: boolean;
  /** Re-fetches the feed from the server. */
  refetch: () => Promise<void>;
  /** Marks one notification read (optimistic, then persisted). */
  markRead: (id: string) => Promise<void>;
  /** Marks every unread notification read (optimistic, then persisted). */
  markAllRead: () => Promise<void>;
}

/**
 * The primary in-app inbox hook: fetches the subscriber's feed, keeps it live via
 * the SSE stream (refetching on each signal), and exposes `markRead` /
 * `markAllRead` with optimistic updates. Must be used within a
 * `<QeetNotifyProvider>`.
 */
export function useInbox(options: UseInboxOptions = {}): UseInboxResult {
  const client = useClient();
  const enabled = options.enabled ?? true;
  const stream = options.stream ?? true;

  const [notifications, setNotifications] = useState<QeetNotification[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<Error>();

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      const records = await client.listNotifications();
      setNotifications(records.map(normalizeNotification));
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    setError(undefined);
    client.listNotifications().then(
      (records) => {
        if (!cancelled) {
          setNotifications(records.map(normalizeNotification));
          setLoading(false);
        }
      },
      (e) => {
        if (!cancelled) {
          setError(e as Error);
          setLoading(false);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [client, enabled]);

  // Keep a stable callback for the stream that always refetches the latest feed.
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;
  const onSignal = useCallback(() => {
    void refetchRef.current();
  }, []);
  const { connected } = useNotificationStream({ enabled: enabled && stream, onSignal });

  const markRead = useCallback(
    async (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      try {
        await client.markRead(id);
      } catch (e) {
        // Roll back the optimistic update on failure.
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: false } : n)));
        throw e;
      }
    },
    [client],
  );

  const markAllRead = useCallback(async () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length === 0) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await Promise.all(unreadIds.map((id) => client.markRead(id)));
    } catch (e) {
      await refetch();
      throw e;
    }
  }, [client, notifications, refetch]);

  const unreadCount = useMemo(() => notifications.reduce((acc, n) => acc + (n.read ? 0 : 1), 0), [notifications]);

  return { notifications, unreadCount, loading, error, connected, refetch, markRead, markAllRead };
}
