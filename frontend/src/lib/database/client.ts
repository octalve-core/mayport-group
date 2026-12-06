import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
const globalDatabase = globalThis as typeof globalThis & {
  mayportSql?: ReturnType<typeof postgres>;
};
export function getDatabase() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database service is not configured");
  const sql =
    globalDatabase.mayportSql ??
    postgres(url, {
      max: process.env.NODE_ENV === "production" ? 10 : 2,
      prepare: false,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  if (process.env.NODE_ENV !== "production") globalDatabase.mayportSql = sql;
  return drizzle(sql, { schema });
}
