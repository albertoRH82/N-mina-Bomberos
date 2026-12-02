import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

// One row per sync space. Every device that knows the sync code reads and writes
// the same row. The id is a SHA-256 hash of the code, so the code itself is never stored.
export const syncStates = pgTable("sync_states", {
  id: text().primaryKey(),
  data: text().notNull(),
  version: integer().notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
