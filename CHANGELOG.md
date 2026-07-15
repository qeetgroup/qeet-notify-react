# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); this project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html) (pre-1.0: minor
versions may include breaking changes).

## [Unreleased]

## [0.1.0]

Initial release. React hooks and components for the Qeet Notify in-app inbox.

### Added

- `QeetNotifyProvider` + `QeetNotifyClient` — a browser client for the in-app inbox
  (feed, mark-read, SSE stream URL), scoped to a `tenantId` + `subscriberId` and
  authenticated with a short-lived subscriber token.
- Hooks: `useClient`, `useInbox` (feed + live SSE + optimistic `markRead`/`markAllRead`),
  `useUnreadCount`, and `useNotificationStream` (low-level SSE).
- Components: `Bell` (badge + popover), `Inbox` (list), `NotificationItem` — dependency
  free, with `qn-*` class hooks and `renderItem` for full control.
- Types: `NotificationRecord`, `NotificationContent`, `QeetNotification`, `StreamSignal`,
  `normalizeNotification`, and `ApiError` with `is*` predicates.
- Dual ESM + CJS build with a rolled-up type declaration; `react` as a peer dependency.
