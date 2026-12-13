import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { config } from "dotenv";
import pg from "pg";

config({ path: ".env.local" });

const projectRef =
  process.env.SUPABASE_PROJECT_REF?.trim() || "junhvqjmrcavnmkudwzx";

function resolveDatabaseUrl(): string {
  if (process.env.SUPABASE_DB_URL?.trim()) {
    return process.env.SUPABASE_DB_URL.trim();
  }
  const password = process.env.SUPABASE_DB_PASSWORD?.trim();
  if (password) {
    return `postgresql://postgres:${encodeURIComponent(password)}@db.${projectRef}.supabase.co:5432/postgres`;
  }
  throw new Error(
    "Set SUPABASE_DB_URL or SUPABASE_DB_PASSWORD in .env.local (Dashboard → Connect → Direct connection; reset DB password if you never saved it). Or run migrations in the SQL Editor — see README.",
  );
}

const SKIP_IF_TABLE_EXISTS: Record<string, string> = {
  "0001_intake.sql": "businesses",
  "0002_crawl.sql": "website_pages",
  "0003_research_prep.sql": "search_queries",
  "0004_provider_runs.sql": "provider_runs",
  "0005_report_results.sql": "report_results",
};

const SKIP_IF_COLUMN_EXISTS: Record<string, { table: string; column: string }> =
  {
    "0006_report_retention.sql": { table: "reports", column: "expires_at" },
    "0007_report_opportunities.sql": {
      table: "report_results",
      column: "opportunities",
    },
  };

async function columnExists(
  client: pg.Client,
  table: string,
  column: string,
): Promise<boolean> {
  const result = await client.query(
    `select 1 from information_schema.columns where table_schema = 'public' and table_name = $1 and column_name = $2`,
    [table, column],
  );
  return (result.rowCount ?? 0) > 0;
}

async function tableExists(
  client: pg.Client,
  table: string,
): Promise<boolean> {
  const result = await client.query(
    `select 1 from information_schema.tables where table_schema = 'public' and table_name = $1`,
    [table],
  );
  return (result.rowCount ?? 0) > 0;
}

async function main() {
  const client = new pg.Client({
    connectionString: resolveDatabaseUrl(),
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();

  const migrationsDir = join(process.cwd(), "supabase/migrations");
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const marker = SKIP_IF_TABLE_EXISTS[file];
    if (marker && (await tableExists(client, marker))) {
      console.log(`Skip ${file} (${marker} already exists)`);
      continue;
    }

    const columnMarker = SKIP_IF_COLUMN_EXISTS[file];
    if (
      columnMarker &&
      (await columnExists(client, columnMarker.table, columnMarker.column))
    ) {
      console.log(
        `Skip ${file} (${columnMarker.table}.${columnMarker.column} already exists)`,
      );
      continue;
    }

    const sql = readFileSync(join(migrationsDir, file), "utf8");
    console.log(`Applying ${file}...`);
    await client.query(sql);
    console.log(`✓ ${file}`);
  }

  await client.end();
  console.log("Migrations up to date.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});