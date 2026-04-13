import { pgTable, serial, varchar, integer, timestamp, text, date, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { devicesTable } from "./devices";
import { workOrdersTable } from "./work_orders";

export const maintenanceLogsTable = pgTable("maintenance_logs", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").references(() => devicesTable.id),
  workOrderId: integer("work_order_id").references(() => workOrdersTable.id),
  engineerId: integer("engineer_id").references(() => usersTable.id),
  maintenanceType: varchar("maintenance_type", { length: 50 }),
  description: text("description"),
  partsUsed: text("parts_used"),
  cost: numeric("cost", { precision: 10, scale: 2 }),
  maintenanceDate: timestamp("maintenance_date").defaultNow(),
  nextMaintenanceDate: date("next_maintenance_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMaintenanceLogSchema = createInsertSchema(maintenanceLogsTable).omit({ id: true, createdAt: true });
export type InsertMaintenanceLog = z.infer<typeof insertMaintenanceLogSchema>;
export type MaintenanceLog = typeof maintenanceLogsTable.$inferSelect;
