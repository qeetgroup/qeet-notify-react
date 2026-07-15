import { useEffect, useRef, useState } from "react";
import type { StreamSignal } from "@/types.js";
import { useClient } from "./useClient.js";

export interface UseNotificationStreamOptions {
  /** When false, no connection is opened. Default true. */
  enabled?: boolean;
  /** Called for every fan-out signal received on the stream. */
  onSignal?: (signal: StreamSignal) => void;
}

export interface UseNotificationStreamResult {
  connected: boolean;
  error?: Error;
  /** The most recent signal received, if any. */
  lastSignal?: StreamSignal;
}

/**
 * Opens the subscriber's live SSE stream and invokes `onSignal` for each fan-out
 * frame. The stream is a lightweight "something changed" signal — `useInbox`
 * builds on this hook and refetches the feed on each signal. The browser
 * `EventSource` reconnects automatically; the connection is closed on unmount.
 *
 * Browser note: `EventSource` can't send an Authorization header, so the resolved
 * subscriber token is appended as an `access_token` query param and same-site
 * session cookies are sent automatically.
 */
export function useNotificationStream(options: UseNotificationStreamOptions = {}): UseNotificationStreamResult {
  const client = useClient();
  const enabled = options.enabled ?? true;

  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<Error>();
  const [lastSignal, setLastSignal] = useState<StreamSignal>();

  // Keep the latest onSignal without re-opening the stream when it changes.
  const onSignalRef = useRef(options.onSignal);
  onSignalRef.current = options.onSignal;

  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (typeof EventSource === "undefined") {
      setError(new Error("EventSource is not available in this environment"));
      return;
    }
    let cancelled = false;

    void (async () => {
      const token = await client.resolveToken();
      if (cancelled) return;
      const es = new EventSource(client.streamUrl(token), { withCredentials: true });
      esRef.current = es;
      es.onopen = () => {
        setConnected(true);
        setError(undefined);
      };
      es.onmessage = (ev: MessageEvent) => {
        try {
          const signal = JSON.parse(String(ev.data)) as StreamSignal;
          setLastSignal(signal);
          onSignalRef.current?.(signal);
        } catch {
          // ignore keep-alive comments / malformed frames
        }
      };
      es.onerror = () => {
        // EventSource auto-reconnects; reflect the transient drop.
        setConnected(false);
      };
    })();

    return () => {
      cancelled = true;
      esRef.current?.close();
      esRef.current = null;
      setConnected(false);
    };
    // client.streamUrl is derived from tenantId/subscriberId/baseUrl, which are
    // fixed for a given client instance.
  }, [client, enabled]);

  return { connected, error, lastSignal };
}
