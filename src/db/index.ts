import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & { __arenaNextJsPostgresqlPool?: Pool };

/** Create the pool only on first use, not during Next.js build or route import. */
export function getPool(): Pool {
  if (!globalForDb.__arenaNextJsPostgresqlPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not configured");
    // node-postgres does not auto-create named prepared statements (and has no
    // postgres.js `prepare` option). Keep queries unnamed for transaction pooling.
    // A small per-instance pool limits serverless connection usage.
    globalForDb.__arenaNextJsPostgresqlPool = new Pool({ connectionString, max: 1 });
  }
  return globalForDb.__arenaNextJsPostgresqlPool;
}

export function getDb() { return drizzle(getPool()); }
