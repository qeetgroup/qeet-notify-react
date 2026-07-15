# Security Policy

## Reporting a vulnerability

Report security issues privately to **security@qeet.in**. Do not open a public
GitHub issue for vulnerabilities. We aim to acknowledge reports within two business
days.

## Handling credentials in the browser

- This SDK runs in the **browser** for a single signed-in subscriber. Authenticate
  with a **short-lived subscriber token** (`token`/`getToken`) that your backend mints
  and scopes to that user's inbox.
- **Never embed a tenant API key (`qn_…`) in browser code.** It grants tenant-wide
  access; the inbox client does not accept one.
- The SSE stream relies on the `access_token` query param and/or same-site session
  cookies (the browser `EventSource` API can't set headers); ensure your deployment
  does not log full URLs with tokens.

## Supported versions

Pre-1.0: the latest minor release receives security fixes. Pin a version and watch
releases.
