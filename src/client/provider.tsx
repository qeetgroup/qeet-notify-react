import { useMemo, type ReactNode } from "react";
import { QeetNotifyClient } from "./client.js";
import type { QeetNotifyClientConfig } from "./config.js";
import { QeetNotifyContext } from "./context.js";

export interface QeetNotifyProviderProps {
  /** Client config (used to build a client if `client` is not supplied). */
  config?: QeetNotifyClientConfig;
  /** A pre-built client (takes precedence over `config`). */
  client?: QeetNotifyClient;
  children: ReactNode;
}

/**
 * Provides a `QeetNotifyClient` to the hooks and components below it. Pass either a
 * `client` or a `config`. Wrap your app (or just the part that renders the inbox)
 * once.
 */
export function QeetNotifyProvider({ config, client, children }: QeetNotifyProviderProps) {
  const value = useMemo(() => client ?? new QeetNotifyClient(config as QeetNotifyClientConfig), [client, config]);
  return <QeetNotifyContext.Provider value={value}>{children}</QeetNotifyContext.Provider>;
}
