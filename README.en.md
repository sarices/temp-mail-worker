# temp-mail-worker

[![CI](https://github.com/sarices/temp-mail-worker/actions/workflows/ci.yml/badge.svg)](https://github.com/sarices/temp-mail-worker/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/runtime-Cloudflare%20Workers-orange.svg)](https://workers.cloudflare.com/)
[![TypeScript](https://img.shields.io/badge/language-TypeScript-blue.svg)](https://www.typescriptlang.org/)

A lightweight temporary mail receiver built with **Cloudflare Workers + Email Routing + D1**.

It receives inbound emails, parses key fields, stores them in D1, and exposes HTTP APIs for listing, retrieving, and deleting emails. The current implementation focuses on being **simple, deployable, and verifiable**, making it a practical starting point for lightweight mail-capture backends.

> Suitable for verification-code capture, notification archiving, and automated test inbox workflows.

| Capability | Status |
| --- | --- |
| Inbound email receiving | Supported |
| D1 persistence | Supported |
| Bearer-token protected API | Supported |
| List / detail / delete endpoints | Supported |
| Attachment content storage | Not supported |
| Outbound email | Not supported |

## Why this project

This project is not trying to be a full-featured mail platform. It is intentionally designed as an **inbound-only baseline that is lightweight, clear, and easy to verify**.

Current design principles:

- **Scoped V1**: inbound receiving, storage, listing, detail, and deletion only
- **Simple deployment**: built around Cloudflare Workers + D1 with minimal infrastructure overhead
- **Verifiable behavior**: local development, staging validation, and real delivery checks are first-class concerns
- **Clear boundaries**: list APIs return summaries, detail APIs return bodies, and attachments are counted but not stored
- **Maintainable structure**: keep responsibilities separated across `worker / modules / types`

If you need a lightweight mail-capture backend, this repository is a practical starting point. If you need a complete email platform, the current scope is intentionally narrower.

## Preview

No official screenshots are included yet. Before publishing publicly, place assets in `docs/screenshots/` and replace the placeholders below:

```md
![API List](docs/screenshots/api-list.png)
![API Detail](docs/screenshots/api-detail.png)
```

Recommended screenshots:

- Worker API debugging screenshots
- Cloudflare Dashboard / Email Routing setup screenshots with sensitive values masked
- Email list / detail API response screenshots

## Features

- Inbound email handling via Email Worker
- Email parsing for body and basic headers
- D1 persistence
- Bearer token protected HTTP APIs
- Email list / detail / delete endpoints
- Idempotent duplicate handling by `message_id`
- Attachment counting without storing attachment content
- Verified on a real staging environment

## Use Cases

- Temporary mailbox backends
- Verification code / notification email capture
- Email capture in automated tests
- Lightweight email archiving and querying

## Scope

Current V1 scope:
- **Inbound emails only**
- Single-table storage with `emails`
- Exact-match query by either `from` or `to`
- Physical delete
- Summary fields only in list API
- Full body only in detail API
- Primary recipient only

Not included:
- Outbound email
- Attachment storage / download
- Multi-recipient search
- Full-text or fuzzy search
- KV / R2 / Queues / Durable Objects

## Architecture Overview

```text
Inbound Email
   ↓
Email Worker entry
   ↓
mail-parser / dedup / repository
   ↓
Cloudflare D1
   ↓
HTTP API (list / detail / delete)
```

The unified Worker entrypoint in `src/index.ts` exports:
- `fetch` for HTTP APIs
- `email` for inbound email processing

## Project Structure

```text
src/
  constants/
    errors.ts                # Error code constants
  modules/
    auth.ts                  # Bearer auth
    dedup.ts                 # message_id dedup logic
    email-repository.ts      # D1 repository
    mail-parser.ts           # Email parsing and normalization
    serializers.ts           # API response serializers
    validators.ts            # Request validation
  types/
    api.ts                   # API response types
    email.ts                 # Email entity types
    env.ts                   # Worker binding types
  worker/
    email-entry.ts           # Inbound email entry
    http-entry.ts            # HTTP API entry
  index.ts                   # Unified Worker entry
migrations/
  0001_init_emails.sql       # Initial D1 migration
tests/
  email-worker/             # Email worker and parser tests
  http-api/                 # HTTP API tests
  repository/               # Repository tests
  helpers/                  # Test helpers
wrangler.toml               # Cloudflare Worker config
package.json                # Scripts and dependencies
README.md                   # Chinese documentation
README.en.md                # English documentation
```

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Initialize local D1

```bash
npm run d1:migrate:local
```

### 3. Start local development server

```bash
npm run dev
```

Default local URL:

```text
http://localhost:8787
```

## Environment Configuration

### Local development

Current bindings:
- D1: `DB`
- Secret: `API_AUTH_SECRET`

Default local development value in `wrangler.toml`:

```toml
[vars]
API_AUTH_SECRET = "change-me-in-dev"
```

### Staging / Production

- `staging` is already connected to a real D1 database and Cloudflare Secret
- `production` still needs real database and secret values

Recommended way to inject secrets:

```bash
wrangler secret put API_AUTH_SECRET --env <env>
```

> Do not commit real secrets into the repository.

## Security Notes

To make this repository safer for public release, follow these rules:

- Never commit real secrets, SMTP passwords, API tokens, or app passwords
- Never store production credentials in `wrangler.toml`, example commands, or test scripts
- This repository already ignores `.dev.vars*`, `.env*`, local SQLite files, and common editor folders
- Inject real runtime secrets via `wrangler secret put`
- If real email or SMTP credentials were ever used locally, rotate them before making the repository public
- If plaintext credentials ever appeared in git history, rewrite history or at least revoke and replace them before publishing

Recommended usage:

```bash
wrangler secret put API_AUTH_SECRET --env staging
wrangler secret put API_AUTH_SECRET --env production
```

Before publishing, it is also recommended to add:
- `.env.example` with placeholders only
- a Security Policy with a vulnerability reporting channel
- documentation for least-privilege Cloudflare API tokens

## Common Commands

```bash
npm run dev
npm run d1:migrate:local
npm run d1:reset:local
npm run typecheck
npm run lint
npm run format
npm run format:write
npm run test
npm run test:watch
```

## API

All endpoints require:

```http
Authorization: Bearer <secret>
```

### List emails

Query by sender:

```http
GET /emails?from=alice@example.com
```

Query by recipient:

```http
GET /emails?to=bob@example.com
```

Rules:
- exactly one of `from` or `to`
- default `limit` is `20`, max `100`
- default `offset` is `0`

Example:

```bash
curl "http://localhost:8787/emails?from=alice@example.com" \
  -H "Authorization: Bearer change-me-in-dev"
```

Sample response:

```json
{
  "items": [
    {
      "id": "ca5f5039-24b8-4869-8369-b8a1e2698423",
      "message_id": "<message-id@example.com>",
      "from_email": "alice@example.com",
      "to_email": "bob@example.com",
      "subject": "hello",
      "text_preview": "email preview",
      "has_attachments": 0,
      "received_at": "2026-03-24T03:52:13.008Z"
    }
  ],
  "pagination": {
    "limit": 20,
    "offset": 0,
    "count": 1
  }
}
```

### Get email detail

```http
GET /emails/{id}
```

Example:

```bash
curl "http://localhost:8787/emails/<EMAIL_ID>" \
  -H "Authorization: Bearer change-me-in-dev"
```

Sample response:

```json
{
  "id": "ca5f5039-24b8-4869-8369-b8a1e2698423",
  "message_id": "<message-id@example.com>",
  "from_email": "alice@example.com",
  "from_name": "Alice",
  "to_email": "bob@example.com",
  "subject": "hello",
  "text_content": "plain text body",
  "html_content": "<p>html body</p>",
  "has_attachments": 0,
  "attachment_count": 0,
  "received_at": "2026-03-24T03:52:13.008Z",
  "sent_at": "2026-03-24T03:51:55.000Z"
}
```

### Delete email

```http
DELETE /emails/{id}
```

Example:

```bash
curl -X DELETE "http://localhost:8787/emails/<EMAIL_ID>" \
  -H "Authorization: Bearer change-me-in-dev"
```

Sample response:

```json
{
  "success": true,
  "id": "ca5f5039-24b8-4869-8369-b8a1e2698423"
}
```

## Error Response

Unified format:

```json
{
  "error": {
    "code": "INVALID_QUERY",
    "message": "error message"
  }
}
```

Main error codes:
- `UNAUTHORIZED`
- `INVALID_AUTH_HEADER`
- `INVALID_QUERY`
- `NOT_FOUND`
- `CONFLICT`
- `INTERNAL_ERROR`

## Test Coverage

Current coverage includes:
- auth success / failure paths
- `from` / `to` query validation
- list / detail / delete APIs
- mail parsing and normalization
- attachment counting
- repository read / write / delete
- duplicate `message_id` semantics
- email entry to D1 integration

## Staging Verification Status

The real staging environment has already verified:
- catch-all inbound routing into Worker
- query by `from` / `to`
- detail API
- delete API
- attachment counting
- duplicate `message_id` idempotent ignore in real delivery flow

## Pre-release Checklist

Before production rollout, make sure to:
- configure a real D1 database for `production`
- inject a real `production` secret
- run production migrations
- execute production smoke tests
- confirm `workers_dev`, custom domains, and Preview URL strategy

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md) before contributing.

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for release notes and notable project changes.

## License

This project is licensed under the [MIT License](./LICENSE).
