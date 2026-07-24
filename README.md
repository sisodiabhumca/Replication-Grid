# Replication Grid

Replication Grid is continuous integration for scientific claims. The MVP is an
internal workspace for machine-learning benchmark papers that maps claims to
evidence, records reproducibility runs, surfaces sensitivity and consistency
findings, and publishes signed, versioned replication manifests.

The reviewable demo includes:

- A replication portfolio with confidence signals and exceptions.
- A claim graph linking assertions to code, datasets, figures, tables, and citations.
- An auditable seven-stage pipeline from artifact intake to signed report.
- A detailed replication report with evidence, material exceptions, review state,
  versions, and a verifiable manifest.
- A validated paper-intake flow for approved paper and repository hosts.
- Adapter boundaries for the approved LLM gateway and an isolated research-code runner.

## Architecture

This is a net-new React application built with Vite and served by a compact,
strict-TypeScript Node.js service. The preferred Next.js stack was intentionally
not used because the Vibe AI approved Node 18 runtime could not consume the
patched current Next.js/Sharp dependency line. This alternative keeps the
approved runtime and produced a zero-vulnerability dependency audit.

PostgreSQL stores user-owned project and report metadata through `DATABASE_URL`.
Research artifacts belong in managed object storage; only object references and
digests belong in PostgreSQL. The app does not write persistent files to its
container.

Research code is never executed by the web service. An explicit user action queues a job
to a separately operated, allowlisted runner control plane. That runner contract
requests an ephemeral worker, deny-by-default networking, a read-only root
filesystem, and bounded CPU, memory, and wall time. Building the worker service is
outside this repository's application boundary.

LLM-assisted claim extraction is isolated in `lib/services/llm-gateway.ts`. It
uses `LLM_API_ENDPOINT` and `LLM_API_KEY`, sends bounded input, requires structured
output, applies a timeout, and validates the result before use.

## Identity and security

Vibe AI's AWS ALB performs Okta authentication. The app has no login, password,
session, or JWT implementation. The Node request boundary requires a valid
organization email in `X-Forwarded-User` on every route except `GET /health`. In
local development only, `DEV_AUTH_USER` can populate that header.

Every database lookup and mutation is scoped by both the resource ID and the
validated owner email. Request DTOs are strict, external URLs require HTTPS and
an approved host, error responses use correlation IDs, and security headers are
set centrally.

Submitted papers and derived results may contain unpublished research,
intellectual property, author information, and sensitive cohort descriptions.
Production storage must use platform encryption, least-privilege access, an
approved retention policy, and field-level redaction for any PII. The MVP UI uses
synthetic demo content only.

## Local development

Requirements: Node.js 18.18–18.20 and npm.

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. Set `DEV_AUTH_USER` to a safe organization test
identity. Persistent API operations also require a PostgreSQL database:

```bash
psql "$DATABASE_URL" -f db/migrations/001_initial.sql
```

Useful commands:

```bash
npm run typecheck
npm test
npm run build
npm run check
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | Production | Listening port; defaults to 3000 in the image |
| `ALLOWED_EMAIL_DOMAIN` | Recommended | Organization domain allowed in ALB identity |
| `DEV_AUTH_USER` | Local only | Development identity convenience |
| `DATABASE_URL` | Persistent operations | PostgreSQL connection string |
| `OBJECT_STORAGE_BUCKET` | Artifact integration | Managed object-storage bucket |
| `LLM_API_ENDPOINT` | Claim extraction | Approved HTTPS LLM gateway endpoint |
| `LLM_API_KEY` | Claim extraction | Gateway credential |
| `LLM_MODEL` | Claim extraction | Approved model identifier |
| `RUNNER_API_ENDPOINT` | Code execution | Isolated runner control-plane endpoint |
| `RUNNER_API_KEY` | Code execution | Runner credential |
| `ALLOWED_RUNNER_HOST` | Code execution | Exact allowlisted runner hostname |
| `REPORT_SIGNING_KEY` | Report publishing | Secret HMAC key, minimum 32 characters |

There are no secret defaults. Production secrets must be injected by Vibe AI or
AWS Secrets Manager and must never be logged.

## API surface

- `GET /health` — unauthenticated, dependency-free liveness check.
- `POST /api/projects` — validates and creates an owner-scoped project.
- `POST /api/analyze` — performs owner authorization and bounded claim extraction.
- `POST /api/runs` — performs owner authorization and queues an isolated run.

The demonstration UI is a compiled React application with synthetic content.
Connecting the portfolio to live list/detail endpoints is the next product
increment.

## Storage and infrastructure

The product requires relational persistence and object storage in production, so
the architecture calls for RDS PostgreSQL and S3. This repository intentionally
does not invent Terraform without the owning platform account, remote-state
backend, network, KMS, and IAM context. Those resources must be added in the
approved infrastructure repository.

No payment flows, public access, GraphQL, webhooks, or app-managed authentication
are included.

## Health check

`GET /health` always returns HTTP 200 and `{ "status": "ok" }`. It does not query
the database, call the LLM gateway, inspect object storage, or require identity.

See [deployment guidance](docs/DEPLOYMENTS.md) and [architecture decisions](docs/ARCHITECTURE.md).
