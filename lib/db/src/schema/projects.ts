import { pgTable, serial, varchar, integer, timestamp, text, date, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  projectCode: varchar("project_code", { length: 30 }).unique().notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 30 }).default("active"),
  priority: varchar("priority", { length: 20 }).default("medium"),
  managerId: integer("manager_id").references(() => usersTable.id),
  startDate: date("start_date"),
  endDate: date("end_date"),
  actualEndDate: date("actual_end_date"),
  budget: numeric("budget", { precision: 15, scale: 2 }),
  progressPercent: integer("progress_percent").default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projectsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
