# Frontend Integration (Lovable)

The Lovable frontend calls this backend via plain `fetch`. Two pieces wire it up:

## 1. Add the API base URL

In Lovable, set the build env vars:

```
VITE_API_BASE_URL=https://api.neri.group
VITE_TURNSTILE_SITE_KEY=0xYOUR_TURNSTILE_SITE_KEY
```

## 2. Add the Turnstile widget to the form

```html
<script
  src="https://challenges.cloudflare.com/turnstile/v0/api.js"
  async
  defer
></script>
<div
  class="cf-turnstile"
  data-sitekey="YOUR_SITE_KEY"
  data-callback="onTurnstile"
></div>
```

## 3. API contract

All backend POST endpoints expect `application/json` and a valid `turnstileToken`. Successful submissions return `{ ok: true }` or `{ ok: true, duplicate: true }`. Errors return `{ error: string }` with a corresponding status code.

The frontend reads the token from the widget and includes it in the POST body
as `turnstileToken`. See `src/lib/api.ts` in the Lovable project.

## 3. Endpoints contract

All POST `application/json`. Success returns `{ ok: true }` (201) or
`{ ok: true, duplicate: true }` (200). Errors return `{ error: string }`
with appropriate status (400/403/429/500).
