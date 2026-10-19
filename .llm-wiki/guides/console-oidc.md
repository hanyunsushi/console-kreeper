---
title: Console OIDC Setup
updated: 2026-10-19
sources:
  - deploy/nginx.conf.example
  - vite.config.ts
  - scripts/auth-callback.mjs
  - src/apps/auth-entry.ts
  - tests/oidc-proxy.test.mjs
---

# Authentik configuration

Use the two existing OAuth2/OpenID Providers for Kreeproxy and Kreepai. Console is another entry to the same business applications, not a third authentication backend. Keep each Provider's Client ID, Client Secret, issuer, subject mapping, scopes and existing policies unchanged so existing account bindings remain valid.

1. Open the Authentik administration interface at `https://oidc.kreeper.cc/if/admin/`.
2. Go to **Applications → Providers**, locate the OAuth2/OpenID Provider attached to Kreeproxy, and choose **Edit**.
3. In **Redirect URIs / Origins**, keep the existing entries and add this URI with matching mode **Strict**: `https://console.kreeper.cc/api/auth/oauth2/callback`.
4. Save, then edit the Provider attached to Kreepai. Keep its existing entries and add this **Strict** URI: `https://console.kreeper.cc/api/kreepai/api/v1/auth/oauth/oidc/callback`.
5. Save. These URI values have no trailing slash, hash or wildcard. Do not replace the original-domain callbacks or change the backends' stored original-site callback settings.

The existing callbacks remain `https://proxy.kreeper.cc/api/auth/oauth2/callback` and `https://ai.kreeper.cc/api/v1/auth/oauth/oidc/callback`. Provider names may differ from the application display names; follow the Provider linked from the corresponding Authentik Application. The Application launch URL is separate from the authorization callback whitelist.

# Backend and gateway compatibility

Each business backend selects its additional Console callback only when the preserved HTTP Host is exactly `console.kreeper.cc` or its default HTTPS port form. Arbitrary Origin, Referer and forwarded-host headers do not select a new origin. Other hosts keep the existing settings. Backend helpers return request-local configuration copies; no database migration, client replacement or account merge is involved.

QingZhou's `internal/api/console_auth.go` selects the fixed Console callback at both OAuth start and callback. Its state configuration hash binds the selected redirect to that flow. After verification it returns to `https://console.kreeper.cc/#/oauth2/callback`; the existing Host adapter imports that known path into `/kreeproxy/oauth2/callback`. The backend scopes `qz_token`, including password login and deletion, to `/api/kreeproxy/` for Console while leaving the Secure/HttpOnly `__Host-` proof cookie at its mandatory `Path=/` with no Domain attribute.

AI's `backend/internal/handler/auth_oidc_console.go` selects the additional API callback for both authorization and token exchange, then returns to `https://console.kreeper.cc/kreepai/auth/oidc/callback`. Original issuer, client, state/nonce/PKCE checks, provisioning/binding policies and token issuance remain in the AI backend. Its temporary OIDC/pending/promo cookies keep their original backend paths; the Console gateway prefixes those paths with `/api/kreepai`, including deletion cookies.

Deploy the two backend changes together with the corresponding Console gateway configuration. The gateway must preserve Host, remove the old blanket QingZhou cookie-path rewrite, preserve its fixed-path 307 callback handoff, and prefix AI `/api/v1/` cookie paths. A static Console artifact update alone does not apply a gateway configuration change. Vite mirrors these semantics for local integration.

# Validation and rollout boundary

Local acceptance covers signed provider fixtures, exact redirect URI exchange, original-site regression, unchanged identity/configuration, missing-proof rejection, QingZhou state origin binding and session deletion. The Host proxy test sends real requests through Vite; an isolated network-disabled Nginx container verifies the actual template's Host and cookie-path behavior. Host callback routing preserves query and fragment handling.

These checks do not modify Authentik or establish a real production login. Current deployment and verification status belongs to [Project Authority](../../agent.md). After registration and deployment, verify both projects from Console and their original domains, including logout and independent sessions. An existing Authentik SSO session usually avoids a second credential prompt, but each application must still complete its own authorization flow.

## See Also

- [Route and Shell Contract](../architecture/route-and-shell-contract.md)
- [Immutable Console Releases](releases.md)
- [Wiki Index](../_index.md)
