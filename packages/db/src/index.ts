import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema.js";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

export const db = drizzle(pool, { schema });

export type Database = typeof db;

export * from "./schema.js";

// Re-export common Drizzle operators so consumers don't need drizzle-orm directly
export { eq, and, or, ne, gt, gte, lt, lte, inArray, sql } from "drizzle-orm";
