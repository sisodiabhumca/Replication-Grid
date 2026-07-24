# Deployments

## Trigger

The Vibe AI pipeline deploys from protected `main` after a reviewed pull request
is merged. Direct pushes to `main` are not permitted. CI runs typechecking, tests,
and the production build.

## Runtime contract

- Container: multi-stage `node:18.20.8-alpine`.
- Runtime user: non-root `nextjs` user.
- Port: injected through `PORT`.
- Health check: unauthenticated `GET /health`, HTTP 200 JSON.
- Persistent local filesystem: not used.

Configure all variables listed in `.env.local.example`. Inject
`DATABASE_URL`, `LLM_API_KEY`, `RUNNER_API_KEY`, and `REPORT_SIGNING_KEY` through
the approved secret path. Do not bake environment files into the image.

## Conditional infrastructure

Production requires:

- Private, encrypted RDS PostgreSQL for projects, claims, runs, and report metadata.
- Private S3 with public access blocked, KMS encryption, lifecycle rules, and
  short-lived authorized downloads for papers, datasets, logs, figures, and reports.
- An independently secured isolated runner service for untrusted Python/R workloads.
- Egress controls allowing the app to reach only PostgreSQL, S3, the approved LLM
  gateway, and the runner control plane.

Apply `db/migrations/001_initial.sql` with the platform migration job before the
first deployment. Additional infrastructure code belongs in the approved owning
repository once account, network, KMS, IAM, and remote-state details are known.

## Post-deploy validation

1. Request `/health` without identity and confirm HTTP 200.
2. Request `/` without the ALB header and confirm HTTP 401.
3. Open the application through Okta and confirm the validated identity is shown.
4. Submit a paper from an approved host and verify an owner-scoped project record.
5. Confirm unapproved or internal URLs are rejected.
6. Queue a test run and verify the app container does not execute research code.
7. Publish and verify a signed report manifest.

## Rollback

Redeploy the last known-good immutable image. Database migrations must be
backward-compatible during rollout. If a migration cannot be backward-compatible,
prepare and test a separate corrective migration; do not manually edit production
records. Artifact objects are content-addressed and report manifests are versioned,
so rollback does not overwrite prior evidence.
