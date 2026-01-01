import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertLifeVisionSchema, 
  insertGoalSchema, 
  insertTaskSchema,
  insertHabitSchema,
  insertHabitLogSchema,
  insertWhiteboardItemSchema,
  insertWhiteboardStrokeSchema,
} from "@shared/schema";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============ Life Visions ============
  app.get("/api/visions", async (_req, res) => {
    try {
      const visions = await storage.getAllVisions();
      res.json(visions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch visions" });
    }
  });

  app.get("/api/visions/:id", async (req, res) => {
    try {
      const vision = await storage.getVision(req.params.id);
      if (!vision) {
        return res.status(404).json({ error: "Vision not found" });
      }
      res.json(vision);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vision" });
    }
  });

  app.post("/api/visions", async (req, res) => {
    try {
      const parsed = insertLifeVisionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid vision data", details: parsed.error });
      }
      const vision = await storage.createVision(parsed.data);
      res.status(201).json(vision);
    } catch (error) {
      res.status(500).json({ error: "Failed to create vision" });
    }
  });

  app.patch("/api/visions/:id", async (req, res) => {
    try {
      const vision = await storage.updateVision(req.params.id, req.body);
      if (!vision) {
        return res.status(404).json({ error: "Vision not found" });
      }
      res.json(vision);
    } catch (error) {
      res.status(500).json({ error: "Failed to update vision" });
    }
  });

  app.delete("/api/visions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteVision(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Vision not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete vision" });
    }
  });

  // ============ Goals ============
  app.get("/api/goals", async (_req, res) => {
    try {
      const goals = await storage.getAllGoals();
      res.json(goals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.get("/api/goals/:id", async (req, res) => {
    try {
      const goal = await storage.getGoal(req.params.id);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch goal" });
    }
  });

  app.get("/api/visions/:visionId/goals", async (req, res) => {
    try {
      const goals = await storage.getGoalsByVision(req.params.visionId);
      res.json(goals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const parsed = insertGoalSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid goal data", details: parsed.error });
      }
      const goal = await storage.createGoal(parsed.data);
      res.status(201).json(goal);
    } catch (error) {
      res.status(500).json({ error: "Failed to create goal" });
    }
  });

  app.patch("/api/goals/:id", async (req, res) => {
    try {
      const goal = await storage.updateGoal(req.params.id, req.body);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error) {
      res.status(500).json({ error: "Failed to update goal" });
    }
  });

  app.delete("/api/goals/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteGoal(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  // ============ Tasks ============
  app.get("/api/tasks", async (_req, res) => {
    try {
      const tasks = await storage.getAllTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task" });
    }
  });

  app.get("/api/goals/:goalId/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasksByGoal(req.params.goalId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const parsed = insertTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid task data", details: parsed.error });
      }
      const task = await storage.createTask(parsed.data);
      res.status(201).json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.updateTask(req.params.id, req.body);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTask(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // ============ Habits ============
  app.get("/api/habits", async (_req, res) => {
    try {
      const habits = await storage.getAllHabits();
      res.json(habits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habits" });
    }
  });

  app.get("/api/habits/:id", async (req, res) => {
    try {
      const habit = await storage.getHabit(req.params.id);
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      res.json(habit);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habit" });
    }
  });

  app.post("/api/habits", async (req, res) => {
    try {
      const parsed = insertHabitSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid habit data", details: parsed.error });
      }
      const habit = await storage.createHabit(parsed.data);
      res.status(201).json(habit);
    } catch (error) {
      res.status(500).json({ error: "Failed to create habit" });
    }
  });

  app.patch("/api/habits/:id", async (req, res) => {
    try {
      const habit = await storage.updateHabit(req.params.id, req.body);
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      res.json(habit);
    } catch (error) {
      res.status(500).json({ error: "Failed to update habit" });
    }
  });

  app.delete("/api/habits/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteHabit(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Habit not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete habit" });
    }
  });

  // ============ Habit Logs ============
  app.get("/api/habit-logs", async (_req, res) => {
    try {
      const logs = await storage.getAllHabitLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habit logs" });
    }
  });

  app.get("/api/habits/:habitId/logs", async (req, res) => {
    try {
      const logs = await storage.getHabitLogsByHabit(req.params.habitId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habit logs" });
    }
  });

  app.post("/api/habit-logs", async (req, res) => {
    try {
      const parsed = insertHabitLogSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid habit log data", details: parsed.error });
      }
      const log = await storage.createHabitLog(parsed.data);
      res.status(201).json(log);
    } catch (error) {
      res.status(500).json({ error: "Failed to create habit log" });
    }
  });

  app.patch("/api/habit-logs/:id", async (req, res) => {
    try {
      const log = await storage.updateHabitLog(req.params.id, req.body);
      if (!log) {
        return res.status(404).json({ error: "Habit log not found" });
      }
      res.json(log);
    } catch (error) {
      res.status(500).json({ error: "Failed to update habit log" });
    }
  });

  app.delete("/api/habit-logs/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteHabitLog(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Habit log not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete habit log" });
    }
  });

  // ============ Whiteboard Items ============
  app.get("/api/whiteboard-items", async (req, res) => {
    try {
      const visionId = req.query.visionId as string | undefined;
      const items = await storage.getWhiteboardItemsByVision(visionId || null);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch whiteboard items" });
    }
  });

  app.get("/api/whiteboard-items/:id", async (req, res) => {
    try {
      const item = await storage.getWhiteboardItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Whiteboard item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch whiteboard item" });
    }
  });

  app.post("/api/whiteboard-items", async (req, res) => {
    try {
      const parsed = insertWhiteboardItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid whiteboard item data", details: parsed.error });
      }
      const item = await storage.createWhiteboardItem(parsed.data);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to create whiteboard item" });
    }
  });

  app.patch("/api/whiteboard-items/:id", async (req, res) => {
    try {
      const item = await storage.updateWhiteboardItem(req.params.id, req.body);
      if (!item) {
        return res.status(404).json({ error: "Whiteboard item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to update whiteboard item" });
    }
  });

  app.delete("/api/whiteboard-items/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWhiteboardItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Whiteboard item not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete whiteboard item" });
    }
  });

  // ============ Whiteboard Strokes ============
  app.get("/api/whiteboard-strokes", async (_req, res) => {
    try {
      const strokes = await storage.getAllWhiteboardStrokes();
      res.json(strokes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch whiteboard strokes" });
    }
  });

  app.post("/api/whiteboard-strokes", async (req, res) => {
    try {
      const parsed = insertWhiteboardStrokeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid stroke data", details: parsed.error });
      }
      const stroke = await storage.createWhiteboardStroke(parsed.data);
      res.status(201).json(stroke);
    } catch (error) {
      res.status(500).json({ error: "Failed to create whiteboard stroke" });
    }
  });

  app.post("/api/whiteboard-strokes/batch", async (req, res) => {
    try {
      const { strokes } = req.body;
      if (!Array.isArray(strokes)) {
        return res.status(400).json({ error: "strokes must be an array" });
      }
      const created = await storage.createWhiteboardStrokes(strokes);
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: "Failed to create whiteboard strokes" });
    }
  });

  app.delete("/api/whiteboard-strokes/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWhiteboardStroke(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Whiteboard stroke not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete whiteboard stroke" });
    }
  });

  app.delete("/api/whiteboard-strokes", async (_req, res) => {
    try {
      await storage.deleteAllWhiteboardStrokes();
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to clear whiteboard strokes" });
    }
  });

  // Register object storage routes for file uploads
  registerObjectStorageRoutes(app);

  return httpServer;
}
