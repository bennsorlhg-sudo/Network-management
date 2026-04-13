import { pgTable, serial, varchar, integer, timestamp, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { devicesTable } from "./devices";

export const faultsTable = pgTable("faults", {
  id: serial("id").primaryKey(),
  faultNumber: varchar("fault_number", { length: 30 }).unique().notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  deviceId: integer("device_id").references(() => devicesTable.id),
  location: varchar("location", { length: 200 }),
  priority: varchar("priority", { length: 20 }).default("medium"),
  status: varchar("status", { length: 30 }).default("open"),
  reportedById: integer("reported_by_id").references(() => usersTable.id),
  assignedToId: integer("assigned_to_id").references(() => usersTable.id),
  reportedAt: timestamp("reported_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
  resolutionNotes: text("resolution_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertFaultSchema = createInsertSchema(faultsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFault = z.infer<typeof insertFaultSchema>;
export type Fault = typeof faultsTable.$inferSelect;
