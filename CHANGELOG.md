# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project is preparing for its first public release.

## [0.1.0] - 2026-03-24

### Added
- Cloudflare Workers based inbound email receiver with unified `fetch` and `email` entrypoints
- D1-backed email persistence with initial migration for the `emails` table and supporting indexes
- Bearer token protected HTTP APIs for list, detail, and delete operations
- Email parsing, normalization, summary extraction, and attachment counting
- Idempotent duplicate handling based on `message_id`
- Local development scripts for Worker startup, local D1 migration, formatting, linting, typecheck, and test execution
- Automated tests covering auth, validators, repository behavior, HTTP API integration, mail parsing, and email-entry to D1 integration
- Staging environment verification covering real inbound routing, API queries, detail lookup, delete flow, attachment counting, and duplicate `message_id` delivery behavior
- Open-source support files including `README.md`, `README.en.md`, `LICENSE`, `SECURITY.md`, `.env.example`, and `CONTRIBUTING.md`
- Repository collaboration templates for bug reports, feature requests, pull requests, screenshots, and GitHub Actions CI

### Changed
- Staging authentication was adjusted to rely on Cloudflare Secret injection instead of plaintext `wrangler.toml` environment variables
- Repository documentation was reorganized to better support open-source publishing and contributor onboarding

### Security
- Added public repository secret-handling guidance and vulnerability disclosure policy
- Expanded ignored local-sensitive files such as `.dev.vars*`, `.env*`, and local SQLite artifacts
- Documented the recommendation to rotate any credentials that may have been exposed during local or staging validation
