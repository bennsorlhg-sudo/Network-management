import { pgTable, serial, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const posPointsTable = pgTable("pos_points", {
  id:         serial("id").primaryKey(),
  posName:    varchar("pos_name",    { length: 200 }).notNull(),
  ownerName:  varchar("owner_name",  { length: 200 }).notNull(),
  ownerPhone: varchar("owner_phone", { length: 50  }).notNull(),
  location:   varchar("location",    { length: 500 }).default(""),
  mapsLink:   varchar("maps_link",   { length: 1000 }).default(""),
  debt:       integer("debt").default(0).notNull(),
  createdAt:  timestamp("created_at").defaultNow(),
  updatedAt:  timestamp("updated_at").defaultNow(),
});

export const insertPosPointSchema = createInsertSchema(posPointsTable).omit({
  id: true, createdAt: true, updatedAt: true,
});
export type InsertPosPoint = z.infer<typeof insertPosPointSchema>;
export type PosPoint = typeof posPointsTable.$inferSelect;
