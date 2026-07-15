# Contributing

Thanks for helping improve the Qeet Notify React SDK.

## Ground rules

- **`react` is a peer dependency** — never bundle it. Keep runtime dependencies at
  zero (the browser provides `fetch` and `EventSource`).
- **No `@qeetrix/ui` dependency.** The built-in components must stay dependency-free
  so external teams can install the SDK without the design system. The richer,
  design-system-styled bell lives in the Qeet Notify console.
- **Subscriber-scoped, browser-safe.** The client targets the in-app inbox for a
  single subscriber. Authenticate with a short-lived subscriber token — never a
  tenant API key in the browser.
- **Imports.** Use the `@/*` path alias for cross-directory imports (not `../../`);
  keep `./sibling` for same-directory imports and the `.js` extension.
- Follow the Rules of Hooks; `eslint-plugin-react-hooks` is enforced.
- Run `pnpm check` (typecheck + lint + test) before pushing.

## Adding a hook

1. Add the hook under `src/hooks/`, using `useClient()` to reach the client.
2. Return a stable shape (`{ data, loading, error, ... }`); clean up subscriptions in
   the effect's teardown; memoize callbacks with `useCallback`.
3. Add any new client method to `src/client/client.ts`.
4. Re-export from `src/hooks/index.ts` and `src/index.ts`.
5. Add a `test/*.test.tsx` using `@testing-library/react` `renderHook` with a
   `QeetNotifyProvider` wrapper and a stubbed `fetch`/`EventSource`.

## Releasing

Bump `package.json`, update the changelog, tag `vX.Y.Z`, and push the tag — the
release workflow runs `check` + `build` and publishes to npm.
