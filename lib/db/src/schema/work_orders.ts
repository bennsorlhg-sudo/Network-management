import { pgTable, serial, varchar, integer, timestamp, text, date, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { devicesTable } from "./devices";
import { faultsTable } from "./faults";

export const workOrdersTable = pgTable("work_orders", {
  id: serial("id").primaryKey(),
  orderNumber: varchar("order_number", { length: 30 }).unique().notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  type: varchar("type", { length: 50 }).default("maintenance"),
  status: varchar("status", { length: 30 }).default("pending"),
  priority: varchar("priority", { length: 20 }).default("medium"),
  deviceId: integer("device_id").references(() => devicesTable.id),
  faultId: integer("fault_id").references(() => faultsTable.id),
  assignedToId: integer("assigned_to_id").references(() => usersTable.id),
  createdById: integer("created_by_id").references(() => usersTable.id),
  scheduledDate: date("scheduled_date"),
  completedDate: date("completed_date"),
  durationHours: numeric("duration_hours", { precision: 5, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertWorkOrderSchema = createInsertSchema(workOrdersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertWorkOrder = z.infer<typeof insertWorkOrderSchema>;
export type WorkOrder = typeof workOrdersTable.$inferSelect;
