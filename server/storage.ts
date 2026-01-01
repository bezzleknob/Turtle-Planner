import { 
  users, type User, type InsertUser,
  lifeVisions, type LifeVision, type InsertLifeVision,
  goals, type Goal, type InsertGoal,
  tasks, type Task, type InsertTask,
  habits, type Habit, type InsertHabit,
  habitLogs, type HabitLog, type InsertHabitLog,
  whiteboardItems, type WhiteboardItem, type InsertWhiteboardItem,
  whiteboardStrokes, type WhiteboardStroke, type InsertWhiteboardStroke,
} from "@shared/schema";
import { db } from "./db";
import { eq, asc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getAllVisions(): Promise<LifeVision[]>;
  getVision(id: string): Promise<LifeVision | undefined>;
  createVision(vision: InsertLifeVision): Promise<LifeVision>;
  updateVision(id: string, vision: Partial<InsertLifeVision>): Promise<LifeVision | undefined>;
  deleteVision(id: string): Promise<boolean>;

  getAllGoals(): Promise<Goal[]>;
  getGoal(id: string): Promise<Goal | undefined>;
  getGoalsByVision(visionId: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, goal: Partial<InsertGoal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;

  getAllTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  getTasksByGoal(goalId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;

  getAllHabits(): Promise<Habit[]>;
  getHabit(id: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  updateHabit(id: string, habit: Partial<InsertHabit>): Promise<Habit | undefined>;
  deleteHabit(id: string): Promise<boolean>;

  getAllHabitLogs(): Promise<HabitLog[]>;
  getHabitLogsByHabit(habitId: string): Promise<HabitLog[]>;
  getHabitLog(id: string): Promise<HabitLog | undefined>;
  createHabitLog(log: InsertHabitLog): Promise<HabitLog>;
  updateHabitLog(id: string, log: Partial<InsertHabitLog>): Promise<HabitLog | undefined>;
  deleteHabitLog(id: string): Promise<boolean>;

  getAllWhiteboardItems(): Promise<WhiteboardItem[]>;
  getWhiteboardItemsByVision(visionId: string | null): Promise<WhiteboardItem[]>;
  getWhiteboardItem(id: string): Promise<WhiteboardItem | undefined>;
  createWhiteboardItem(item: InsertWhiteboardItem): Promise<WhiteboardItem>;
  updateWhiteboardItem(id: string, item: Partial<InsertWhiteboardItem>): Promise<WhiteboardItem | undefined>;
  deleteWhiteboardItem(id: string): Promise<boolean>;

  getAllWhiteboardStrokes(): Promise<WhiteboardStroke[]>;
  getWhiteboardStroke(id: string): Promise<WhiteboardStroke | undefined>;
  createWhiteboardStroke(stroke: InsertWhiteboardStroke): Promise<WhiteboardStroke>;
  createWhiteboardStrokes(strokes: InsertWhiteboardStroke[]): Promise<WhiteboardStroke[]>;
  deleteWhiteboardStroke(id: string): Promise<boolean>;
  deleteAllWhiteboardStrokes(): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllVisions(): Promise<LifeVision[]> {
    return db.select().from(lifeVisions).orderBy(asc(lifeVisions.displayOrder));
  }

  async getVision(id: string): Promise<LifeVision | undefined> {
    const [vision] = await db.select().from(lifeVisions).where(eq(lifeVisions.id, id));
    return vision || undefined;
  }

  async createVision(insertVision: InsertLifeVision): Promise<LifeVision> {
    const [vision] = await db.insert(lifeVisions).values(insertVision).returning();
    return vision;
  }

  async updateVision(id: string, updates: Partial<InsertLifeVision>): Promise<LifeVision | undefined> {
    const [vision] = await db.update(lifeVisions).set(updates).where(eq(lifeVisions.id, id)).returning();
    return vision || undefined;
  }

  async deleteVision(id: string): Promise<boolean> {
    const result = await db.delete(lifeVisions).where(eq(lifeVisions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getAllGoals(): Promise<Goal[]> {
    return db.select().from(goals).orderBy(asc(goals.displayOrder));
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    return goal || undefined;
  }

  async getGoalsByVision(visionId: string): Promise<Goal[]> {
    return db.select().from(goals).where(eq(goals.visionId, visionId)).orderBy(asc(goals.displayOrder));
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const [goal] = await db.insert(goals).values(insertGoal).returning();
    return goal;
  }

  async updateGoal(id: string, updates: Partial<InsertGoal>): Promise<Goal | undefined> {
    const [goal] = await db.update(goals).set(updates).where(eq(goals.id, id)).returning();
    return goal || undefined;
  }

  async deleteGoal(id: string): Promise<boolean> {
    const result = await db.delete(goals).where(eq(goals.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getAllTasks(): Promise<Task[]> {
    return db.select().from(tasks).orderBy(asc(tasks.displayOrder));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task || undefined;
  }

  async getTasksByGoal(goalId: string): Promise<Task[]> {
    return db.select().from(tasks).where(eq(tasks.goalId, goalId)).orderBy(asc(tasks.displayOrder));
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(insertTask).returning();
    return task;
  }

  async updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const [task] = await db.update(tasks).set(updates).where(eq(tasks.id, id)).returning();
    return task || undefined;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getAllHabits(): Promise<Habit[]> {
    return db.select().from(habits).orderBy(asc(habits.displayOrder));
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    const [habit] = await db.select().from(habits).where(eq(habits.id, id));
    return habit || undefined;
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const [habit] = await db.insert(habits).values(insertHabit).returning();
    return habit;
  }

  async updateHabit(id: string, updates: Partial<InsertHabit>): Promise<Habit | undefined> {
    const [habit] = await db.update(habits).set(updates).where(eq(habits.id, id)).returning();
    return habit || undefined;
  }

  async deleteHabit(id: string): Promise<boolean> {
    const result = await db.delete(habits).where(eq(habits.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getAllHabitLogs(): Promise<HabitLog[]> {
    return db.select().from(habitLogs);
  }

  async getHabitLogsByHabit(habitId: string): Promise<HabitLog[]> {
    return db.select().from(habitLogs).where(eq(habitLogs.habitId, habitId));
  }

  async getHabitLog(id: string): Promise<HabitLog | undefined> {
    const [log] = await db.select().from(habitLogs).where(eq(habitLogs.id, id));
    return log || undefined;
  }

  async createHabitLog(insertLog: InsertHabitLog): Promise<HabitLog> {
    const [log] = await db.insert(habitLogs).values(insertLog).returning();
    return log;
  }

  async updateHabitLog(id: string, updates: Partial<InsertHabitLog>): Promise<HabitLog | undefined> {
    const [log] = await db.update(habitLogs).set(updates).where(eq(habitLogs.id, id)).returning();
    return log || undefined;
  }

  async deleteHabitLog(id: string): Promise<boolean> {
    const result = await db.delete(habitLogs).where(eq(habitLogs.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getAllWhiteboardItems(): Promise<WhiteboardItem[]> {
    return db.select().from(whiteboardItems).orderBy(asc(whiteboardItems.zIndex));
  }

  async getWhiteboardItemsByVision(visionId: string | null): Promise<WhiteboardItem[]> {
    if (visionId) {
      return db.select().from(whiteboardItems).where(eq(whiteboardItems.visionId, visionId)).orderBy(asc(whiteboardItems.zIndex));
    }
    return db.select().from(whiteboardItems).orderBy(asc(whiteboardItems.zIndex));
  }

  async getWhiteboardItem(id: string): Promise<WhiteboardItem | undefined> {
    const [item] = await db.select().from(whiteboardItems).where(eq(whiteboardItems.id, id));
    return item || undefined;
  }

  async createWhiteboardItem(insertItem: InsertWhiteboardItem): Promise<WhiteboardItem> {
    const [item] = await db.insert(whiteboardItems).values(insertItem).returning();
    return item;
  }

  async updateWhiteboardItem(id: string, updates: Partial<InsertWhiteboardItem>): Promise<WhiteboardItem | undefined> {
    const [item] = await db.update(whiteboardItems).set(updates).where(eq(whiteboardItems.id, id)).returning();
    return item || undefined;
  }

  async deleteWhiteboardItem(id: string): Promise<boolean> {
    const result = await db.delete(whiteboardItems).where(eq(whiteboardItems.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getAllWhiteboardStrokes(): Promise<WhiteboardStroke[]> {
    return db.select().from(whiteboardStrokes).orderBy(asc(whiteboardStrokes.zIndex));
  }

  async getWhiteboardStroke(id: string): Promise<WhiteboardStroke | undefined> {
    const [stroke] = await db.select().from(whiteboardStrokes).where(eq(whiteboardStrokes.id, id));
    return stroke || undefined;
  }

  async createWhiteboardStroke(insertStroke: InsertWhiteboardStroke): Promise<WhiteboardStroke> {
    const [stroke] = await db.insert(whiteboardStrokes).values(insertStroke).returning();
    return stroke;
  }

  async createWhiteboardStrokes(insertStrokes: InsertWhiteboardStroke[]): Promise<WhiteboardStroke[]> {
    if (insertStrokes.length === 0) return [];
    return db.insert(whiteboardStrokes).values(insertStrokes).returning();
  }

  async deleteWhiteboardStroke(id: string): Promise<boolean> {
    const result = await db.delete(whiteboardStrokes).where(eq(whiteboardStrokes.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async deleteAllWhiteboardStrokes(): Promise<boolean> {
    await db.delete(whiteboardStrokes);
    return true;
  }
}

export const storage = new DatabaseStorage();
