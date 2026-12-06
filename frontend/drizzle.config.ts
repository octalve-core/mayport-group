import { defineConfig } from "drizzle-kit";
export default defineConfig({
  schema: "./src/app/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://mayport:mayport@localhost:5432/mayport",
  },
  strict: true,
  verbose: true,
});
