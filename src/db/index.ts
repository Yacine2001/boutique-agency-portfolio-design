import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & { __arenaNextJsPostgresqlPool?: Pool };

/** Create the pool only on first use, not during Next.js build or route import. */
export function getPool(): Pool {
  if (!globalForDb.__arenaNextJsPostgresqlPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not configured");
    globalForDb.__arenaNextJsPostgresqlPool = new Pool({ connectionString });
  }
  return globalForDb.__arenaNextJsPostgresqlPool;
}

export function getDb() { return drizzle(getPool()); }
