import { Pool } from "pg";

let pool: Pool | undefined;

function database(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for persistent operations");
  }
  pool ??= new Pool({
    connectionString,
    max: 8,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    ssl:
      process.env.NODE_ENV === "production"
        ? { rejectUnauthorized: true }
        : undefined
  });
  return pool;
}

export async function createProject(input: {
  id: string;
  ownerEmail: string;
  title: string;
  paperUrl: string;
  repositoryUrl: string;
  field: string;
  notes: string;
}): Promise<{ id: string; createdAt: string }> {
  const result = await database().query<{ id: string; created_at: Date }>(
    `INSERT INTO projects
      (id, owner_email, title, paper_url, repository_url, field, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, created_at`,
    [
      input.id,
      input.ownerEmail,
      input.title,
      input.paperUrl,
      input.repositoryUrl,
      input.field,
      input.notes
    ]
  );
  return {
    id: result.rows[0].id,
    createdAt: result.rows[0].created_at.toISOString()
  };
}

export async function findOwnedProject(
  id: string,
  ownerEmail: string
): Promise<{ id: string; title: string } | null> {
  const result = await database().query<{ id: string; title: string }>(
    "SELECT id, title FROM projects WHERE id = $1 AND owner_email = $2",
    [id, ownerEmail]
  );
  return result.rows[0] ?? null;
}

export async function saveReport(input: {
  id: string;
  projectId: string;
  ownerEmail: string;
  version: string;
  manifest: unknown;
  signature: string;
}): Promise<void> {
  await database().query(
    `INSERT INTO reports
      (id, project_id, owner_email, version, manifest, signature)
     SELECT $1, id, $3, $4, $5::jsonb, $6
     FROM projects
     WHERE id = $2 AND owner_email = $3`,
    [
      input.id,
      input.projectId,
      input.ownerEmail,
      input.version,
      JSON.stringify(input.manifest),
      input.signature
    ]
  );
}
