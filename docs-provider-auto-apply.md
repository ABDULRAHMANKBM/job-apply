# Provider-based Auto-Apply

Do not automate random LinkedIn/Indeed browser sessions. It is unreliable and can get accounts restricted.

This project supports auto-apply only through an approved provider webhook.

## Environment variable

```txt
AUTO_APPLY_WEBHOOK_URL=https://your-provider.example/apply
```

## Request sent by JobPilot

```json
{
  "job": {
    "id": "uuid",
    "source": "greenhouse_boards",
    "title": "Frontend Engineer",
    "company": "example",
    "url": "https://..."
  },
  "requested_at": "2026-05-15T00:00:00.000Z"
}
```

## Expected response

```json
{
  "applied": true,
  "proof_url": "https://proof-or-confirmation-url",
  "proof_note": "Application submitted successfully"
}
```

## Recommended real implementations

1. Gmail draft provider: create a draft email with CV + cover letter, then manually review and send.
2. Greenhouse application provider: only for companies/forms where you have the required API/auth and consent.
3. Lever application provider: only through legitimate workflow/ATS access.
4. Company-owned career form: safe if you own the form or have permission.

## What not to build

- CAPTCHA bypass.
- Login/session automation for LinkedIn or Indeed.
- Mass applications without review.
- Fake proof screenshots.
