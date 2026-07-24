# Architecture decisions

## ADR-001: React and Node application boundary

Use a Vite-built React frontend and a compact TypeScript Node service for the
initial internal product. Next.js was evaluated first, but patched current
versions require Node 20 while Vibe AI's approved image contract requires Node
18; the remaining Node 18-compatible line introduced high-risk transitive
advisories. The selected stack preserves React and TypeScript, has a clean
dependency audit, and supports identity enforcement, validated APIs, and report
views in one container.

## ADR-002: Durable metadata and managed artifacts

Replication projects are structured, user-owned, and versioned, so PostgreSQL is
required. Papers, datasets, run logs, environments, generated figures, and report
files are objects and belong in S3. The database stores references and digests.
The container filesystem is not persistent storage.

## ADR-003: Untrusted execution is a separate service

Python, R, notebooks, and repository build scripts are adversarial inputs. The web
application only sends a constrained job description to an exact, allowlisted
HTTPS runner endpoint. Workers must be ephemeral, unprivileged, resource-bounded,
read-only by default, and isolated from production networks and credentials.

## ADR-004: Machine-learning benchmark MVP

The first schema and demonstration target machine-learning benchmark claims:
reported metrics, baselines, datasets, code, environment reconstruction, reruns,
independent metric implementations, sensitivity grids, and text/table/figure
consistency. The claim/evidence model remains general enough for later scientific
domains.

## Future claim graph

The long-term graph should add global claim identities, citation and derivation
edges, independent replication events, contradiction/supersession semantics,
reviewer attestations, and public confidence projections. Publication must preserve
private-project authorization and disclose only explicitly approved report fields.
