import { pgTable, serial, varchar, integer, timestamp, date, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const devicesTable = pgTable("devices", {
  id: serial("id").primaryKey(),
  deviceCode: varchar("device_code", { length: 50 }).unique().notNull(),
  name: varchar("name", { length: 150 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  brand: varchar("brand", { length: 100 }),
  model: varchar("model", { length: 100 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  macAddress: varchar("mac_address", { length: 17 }),
  location: varchar("location", { length: 200 }),
  floor: varchar("floor", { length: 50 }),
  building: varchar("building", { length: 100 }),
  status: varchar("status", { length: 20 }).default("active"),
  installationDate: date("installation_date"),
  lastCheck: timestamp("last_check"),
  notes: text("notes"),
  assignedEngineerId: integer("assigned_engineer_id").references(() => usersTable.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDeviceSchema = createInsertSchema(devicesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Device = typeof devicesTable.$inferSelect;
