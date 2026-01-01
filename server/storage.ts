import { 
  type User, type InsertUser,
  type LifeVision, type InsertLifeVision,
  type Goal, type InsertGoal,
  type Task, type InsertTask,
  type Habit, type InsertHabit,
  type HabitLog, type InsertHabitLog,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Life Visions
  getAllVisions(): Promise<LifeVision[]>;
  getVision(id: string): Promise<LifeVision | undefined>;
  createVision(vision: InsertLifeVision): Promise<LifeVision>;
  updateVision(id: string, vision: Partial<InsertLifeVision>): Promise<LifeVision | undefined>;
  deleteVision(id: string): Promise<boolean>;

  // Goals
  getAllGoals(): Promise<Goal[]>;
  getGoal(id: string): Promise<Goal | undefined>;
  getGoalsByVision(visionId: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, goal: Partial<InsertGoal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;

  // Tasks
  getAllTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  getTasksByGoal(goalId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;

  // Habits
  getAllHabits(): Promise<Habit[]>;
  getHabit(id: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  updateHabit(id: string, habit: Partial<InsertHabit>): Promise<Habit | undefined>;
  deleteHabit(id: string): Promise<boolean>;

  // Habit Logs
  getAllHabitLogs(): Promise<HabitLog[]>;
  getHabitLogsByHabit(habitId: string): Promise<HabitLog[]>;
  getHabitLog(id: string): Promise<HabitLog | undefined>;
  createHabitLog(log: InsertHabitLog): Promise<HabitLog>;
  updateHabitLog(id: string, log: Partial<InsertHabitLog>): Promise<HabitLog | undefined>;
  deleteHabitLog(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private visions: Map<string, LifeVision>;
  private goals: Map<string, Goal>;
  private tasks: Map<string, Task>;
  private habits: Map<string, Habit>;
  private habitLogs: Map<string, HabitLog>;

  constructor() {
    this.users = new Map();
    this.visions = new Map();
    this.goals = new Map();
    this.tasks = new Map();
    this.habits = new Map();
    this.habitLogs = new Map();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Life Visions
  async getAllVisions(): Promise<LifeVision[]> {
    return Array.from(this.visions.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async getVision(id: string): Promise<LifeVision | undefined> {
    return this.visions.get(id);
  }

  async createVision(insertVision: InsertLifeVision): Promise<LifeVision> {
    const id = randomUUID();
    const vision: LifeVision = { ...insertVision, id };
    this.visions.set(id, vision);
    return vision;
  }

  async updateVision(id: string, updates: Partial<InsertLifeVision>): Promise<LifeVision | undefined> {
    const vision = this.visions.get(id);
    if (!vision) return undefined;
    const updated = { ...vision, ...updates };
    this.visions.set(id, updated);
    return updated;
  }

  async deleteVision(id: string): Promise<boolean> {
    return this.visions.delete(id);
  }

  // Goals
  async getAllGoals(): Promise<Goal[]> {
    return Array.from(this.goals.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    return this.goals.get(id);
  }

  async getGoalsByVision(visionId: string): Promise<Goal[]> {
    return Array.from(this.goals.values())
      .filter(g => g.visionId === visionId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const id = randomUUID();
    const goal: Goal = { ...insertGoal, id };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, updates: Partial<InsertGoal>): Promise<Goal | undefined> {
    const goal = this.goals.get(id);
    if (!goal) return undefined;
    const updated = { ...goal, ...updates };
    this.goals.set(id, updated);
    return updated;
  }

  async deleteGoal(id: string): Promise<boolean> {
    return this.goals.delete(id);
  }

  // Tasks
  async getAllTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async getTasksByGoal(goalId: string): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .filter(t => t.goalId === goalId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = { ...insertTask, id };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    const updated = { ...task, ...updates };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  // Habits
  async getAllHabits(): Promise<Habit[]> {
    return Array.from(this.habits.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    return this.habits.get(id);
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const id = randomUUID();
    const habit: Habit = { ...insertHabit, id };
    this.habits.set(id, habit);
    return habit;
  }

  async updateHabit(id: string, updates: Partial<InsertHabit>): Promise<Habit | undefined> {
    const habit = this.habits.get(id);
    if (!habit) return undefined;
    const updated = { ...habit, ...updates };
    this.habits.set(id, updated);
    return updated;
  }

  async deleteHabit(id: string): Promise<boolean> {
    return this.habits.delete(id);
  }

  // Habit Logs
  async getAllHabitLogs(): Promise<HabitLog[]> {
    return Array.from(this.habitLogs.values());
  }

  async getHabitLogsByHabit(habitId: string): Promise<HabitLog[]> {
    return Array.from(this.habitLogs.values()).filter(l => l.habitId === habitId);
  }

  async getHabitLog(id: string): Promise<HabitLog | undefined> {
    return this.habitLogs.get(id);
  }

  async createHabitLog(insertLog: InsertHabitLog): Promise<HabitLog> {
    const id = randomUUID();
    const log: HabitLog = { ...insertLog, id };
    this.habitLogs.set(id, log);
    return log;
  }

  async updateHabitLog(id: string, updates: Partial<InsertHabitLog>): Promise<HabitLog | undefined> {
    const log = this.habitLogs.get(id);
    if (!log) return undefined;
    const updated = { ...log, ...updates };
    this.habitLogs.set(id, updated);
    return updated;
  }

  async deleteHabitLog(id: string): Promise<boolean> {
    return this.habitLogs.delete(id);
  }
}

export const storage = new MemStorage();
