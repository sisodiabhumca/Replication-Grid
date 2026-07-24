## Summary

- What changed:
- Why:

## Vibe AI checks

- [ ] `GET /health` returns HTTP 200 without authentication.
- [ ] Non-health routes validate `X-Forwarded-User`.
- [ ] User-owned data access is owner-scoped.
- [ ] Inputs, URLs, LLM output, and runner output are validated.
- [ ] Secrets remain environment-only.
- [ ] Tests, build, README, changelog, and deployment notes are current.

## Reviewer validation

- [ ] The product behavior matches the request.
- [ ] Sensitive data handling is appropriate.
- [ ] No submitted code executes in the application container.
- [ ] Deployment and rollback notes make sense.
