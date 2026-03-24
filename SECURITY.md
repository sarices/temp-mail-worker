# Security Policy

## Supported Scope

This repository currently covers a Cloudflare Workers based inbound mail receiver with D1 persistence and HTTP APIs.

Security-sensitive areas include:
- authentication via `Authorization: Bearer <secret>`
- inbound email parsing
- Cloudflare Email Routing / Worker integration
- D1 data storage and deletion APIs
- deployment configuration and secret handling

## Reporting a Vulnerability

If you discover a security issue, please do **not** open a public issue first.

Please report it privately to the maintainer through a trusted private channel before public disclosure.

Your report should include:
- a clear description of the issue
- impact and affected area
- reproduction steps or a proof of concept
- suggested remediation, if available

## Secret Handling Expectations

When working with this project:
- never commit real secrets, SMTP passwords, or API tokens
- use `wrangler secret put` for runtime secrets
- rotate any credential that may have been exposed during testing
- review git history before publishing the repository

## Disclosure Process

After a valid report is received, the expected process is:
1. confirm the issue
2. assess severity and scope
3. prepare and verify a fix
4. rotate affected credentials if needed
5. publish the fix and disclose responsibly
