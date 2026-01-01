import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Available colors for customization
export const AVAILABLE_COLORS = [
  { name: "Purple", value: "#8B5CF6" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Cyan", value: "#06B6D4" },
  { name: "Teal", value: "#14B8A6" },
  { name: "Green", value: "#22C55E" },
  { name: "Lime", value: "#84CC16" },
  { name: "Yellow", value: "#EAB308" },
  { name: "Orange", value: "#F97316" },
  { name: "Red", value: "#EF4444" },
  { name: "Pink", value: "#EC4899" },
  { name: "Rose", value: "#F43F5E" },
  { name: "Indigo", value: "#6366F1" },
] as const;

// Available icons
export const AVAILABLE_ICONS = [
  "Target", "Star", "Heart", "Rocket", "Trophy", "Flag", "Compass", "Mountain",
  "Sun", "Moon", "Zap", "Flame", "Crown", "Award", "Medal", "Gem",
  "Briefcase", "GraduationCap", "Home", "Users", "Wallet", "TrendingUp",
  "Brain", "Dumbbell", "Apple", "Book", "Palette", "Music", "Camera", "Globe"
] as const;

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Life Vision - 1-3 year future goals
export const lifeVisions = pgTable("life_visions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  horizonStart: date("horizon_start").notNull(),
  horizonEnd: date("horizon_end").notNull(),
  colorHex: text("color_hex").notNull().default("#8B5CF6"),
  iconKey: text("icon_key").notNull().default("Target"),
  displayOrder: integer("display_order").notNull().default(0),
});

export const insertLifeVisionSchema = createInsertSchema(lifeVisions).omit({
  id: true,
});

export type InsertLifeVision = z.infer<typeof insertLifeVisionSchema>;
export type LifeVision = typeof lifeVisions.$inferSelect;

// Goals - connected to Life Vision
export type GoalCadence = "annual" | "quarterly" | "monthly" | "custom";
export type GoalStatus = "not_started" | "in_progress" | "completed" | "on_hold";

export const goals = pgTable("goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visionId: varchar("vision_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  cadence: text("cadence").notNull().default("quarterly"),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  colorHex: text("color_hex"),
  iconKey: text("icon_key"),
  status: text("status").notNull().default("not_started"),
  displayOrder: integer("display_order").notNull().default(0),
});

export const insertGoalSchema = createInsertSchema(goals).omit({
  id: true,
});

export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type Goal = typeof goals.$inferSelect;

// Tasks - connected to Goals
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "todo" | "in_progress" | "completed" | "cancelled";

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  goalId: varchar("goal_id").notNull(),
  title: text("title").notNull(),
  notes: text("notes"),
  priority: text("priority").notNull().default("medium"),
  startDate: date("start_date"),
  dueDate: date("due_date"),
  status: text("status").notNull().default("todo"),
  estimatedMinutes: integer("estimated_minutes"),
  actualMinutes: integer("actual_minutes"),
  parentTaskId: varchar("parent_task_id"),
  displayOrder: integer("display_order").notNull().default(0),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
});

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

// Habits - can be connected to vision or goal
export type HabitType = "binary" | "quantitative";
export type HabitFrequency = "daily" | "weekly" | "custom";

export const habits = pgTable("habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visionId: varchar("vision_id"),
  goalId: varchar("goal_id"),
  name: text("name").notNull(),
  description: text("description"),
  habitType: text("habit_type").notNull().default("binary"),
  targetValue: integer("target_value").notNull().default(1),
  unitLabel: text("unit_label"),
  frequency: text("frequency").notNull().default("daily"),
  colorHex: text("color_hex").notNull().default("#22C55E"),
  iconKey: text("icon_key").notNull().default("Star"),
  displayOrder: integer("display_order").notNull().default(0),
});

export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
});

export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;

// Habit Logs - daily tracking
export const habitLogs = pgTable("habit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull(),
  logDate: date("log_date").notNull(),
  value: integer("value").notNull().default(0),
  notes: text("notes"),
});

export const insertHabitLogSchema = createInsertSchema(habitLogs).omit({
  id: true,
});

export type InsertHabitLog = z.infer<typeof insertHabitLogSchema>;
export type HabitLog = typeof habitLogs.$inferSelect;

// Whiteboard Items - for vision board canvas
export type WhiteboardItemType = "image" | "text" | "pdf";

export const whiteboardItems = pgTable("whiteboard_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visionId: varchar("vision_id"),
  itemType: text("item_type").notNull().default("image"),
  content: text("content"),
  objectPath: text("object_path"),
  positionX: integer("position_x").notNull().default(100),
  positionY: integer("position_y").notNull().default(100),
  width: integer("width").notNull().default(200),
  height: integer("height").notNull().default(200),
  rotation: integer("rotation").notNull().default(0),
  zIndex: integer("z_index").notNull().default(1),
  colorHex: text("color_hex"),
  fontSize: integer("font_size"),
  displayOrder: integer("display_order").notNull().default(0),
});

export const insertWhiteboardItemSchema = createInsertSchema(whiteboardItems).omit({
  id: true,
});

export type InsertWhiteboardItem = z.infer<typeof insertWhiteboardItemSchema>;
export type WhiteboardItem = typeof whiteboardItems.$inferSelect;

// Whiteboard Strokes - for freehand drawing
export type StrokeTool = "pen" | "highlighter" | "eraser";

export const whiteboardStrokes = pgTable("whiteboard_strokes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visionId: varchar("vision_id"),
  tool: text("tool").notNull().default("pen"),
  points: text("points").notNull(),
  colorHex: text("color_hex").notNull().default("#000000"),
  strokeWidth: integer("stroke_width").notNull().default(3),
  opacity: integer("opacity").notNull().default(100),
  zIndex: integer("z_index").notNull().default(0),
});

export const insertWhiteboardStrokeSchema = createInsertSchema(whiteboardStrokes).omit({
  id: true,
});

export type InsertWhiteboardStroke = z.infer<typeof insertWhiteboardStrokeSchema>;
export type WhiteboardStroke = typeof whiteboardStrokes.$inferSelect;

// Helper types for frontend
export interface VisionWithGoals extends LifeVision {
  goals: GoalWithTasks[];
}

export interface GoalWithTasks extends Goal {
  tasks: Task[];
  progress: number;
}

export interface HabitWithLogs extends Habit {
  logs: HabitLog[];
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
}

// Calendar item for unified view
export interface CalendarItem {
  id: string;
  type: "vision" | "goal" | "task" | "habit";
  title: string;
  startDate: string;
  endDate?: string;
  colorHex: string;
  status?: string;
}

// Gantt item for timeline view
export interface GanttItem {
  id: string;
  type: "vision" | "goal" | "task";
  title: string;
  startDate: string;
  endDate: string;
  colorHex: string;
  parentId?: string;
  progress?: number;
}
