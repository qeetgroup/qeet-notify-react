import { createContext } from "react";
import type { QeetNotifyClient } from "./client.js";

/** React context holding the shared in-app inbox client. `null` until a provider mounts. */
export const QeetNotifyContext = createContext<QeetNotifyClient | null>(null);
