import { pgTable, serial, varchar, integer, timestamp, text, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const dailyReportsTable = pgTable("daily_reports", {
  id: serial("id").primaryKey(),
  reportNumber: varchar("report_number", { length: 30 }).unique().notNull(),
  engineerId: integer("engineer_id").references(() => usersTable.id),
  reportDate: date("report_date"),
  summary: text("summary"),
  devicesChecked: integer("devices_checked").default(0),
  faultsResolved: integer("faults_resolved").default(0),
  workOrdersDone: integer("work_orders_done").default(0),
  issues: text("issues"),
  recommendations: text("recommendations"),
  status: varchar("status", { length: 20 }).default("draft"),
  reviewedById: integer("reviewed_by_id").references(() => usersTable.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDailyReportSchema = createInsertSchema(dailyReportsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDailyReport = z.infer<typeof insertDailyReportSchema>;
export type DailyReport = typeof dailyReportsTable.$inferSelect;
