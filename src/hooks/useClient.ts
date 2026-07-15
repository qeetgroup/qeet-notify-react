import { useContext } from "react";
import type { QeetNotifyClient } from "@/client/client.js";
import { QeetNotifyContext } from "@/client/context.js";

/** Returns the client provided by the nearest `QeetNotifyProvider`. Throws if none. */
export function useClient(): QeetNotifyClient {
  const client = useContext(QeetNotifyContext);
  if (!client) {
    throw new Error("useClient must be used within a <QeetNotifyProvider>");
  }
  return client;
}
