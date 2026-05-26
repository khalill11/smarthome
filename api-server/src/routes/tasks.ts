import { Router, type IRouter } from "express";
import { db, tasksTable } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getAuthUserId } from "../lib/authRequest";

const router: IRouter = Router();

const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  dueDate: z.string().datetime().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(["pending", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  dueDate: z.string().datetime().optional(),
});

router.get("/tasks", async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId) return res.status(401).json({ error: "missing_auth" });

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(eq(tasksTable.userId, userId))
    .orderBy(tasksTable.createdAt);

  return res.json({ tasks });
});

router.post("/tasks", async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId) return res.status(401).json({ error: "missing_auth" });

  const body = createTaskSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "invalid_body", details: body.error.format() });

  const inserted = await db
    .insert(tasksTable)
    .values({
      userId,
      title: body.data.title,
      description: body.data.description,
      priority: body.data.priority,
      dueDate: body.data.dueDate ? new Date(body.data.dueDate) : null,
    })
    .returning();

  const task = inserted[0];
  if (!task) return res.status(500).json({ error: "create_failed" });

  return res.status(201).json({ task });
});

router.patch("/tasks/:id", async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId) return res.status(401).json({ error: "missing_auth" });

  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "invalid_id" });

  const body = updateTaskSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "invalid_body", details: body.error.format() });

  const updated = await db
    .update(tasksTable)
    .set({
      ...body.data,
      dueDate: body.data.dueDate ? new Date(body.data.dueDate) : undefined,
      updatedAt: new Date(),
    })
    .where(and(eq(tasksTable.id, id), eq(tasksTable.userId, userId)))
    .returning();

  const task = updated[0];
  if (!task) return res.status(404).json({ error: "task_not_found" });

  return res.json({ task });
});

router.delete("/tasks/:id", async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId) return res.status(401).json({ error: "missing_auth" });

  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "invalid_id" });

  const deleted = await db
    .delete(tasksTable)
    .where(and(eq(tasksTable.id, id), eq(tasksTable.userId, userId)))
    .returning();

  if (deleted.length === 0) return res.status(404).json({ error: "task_not_found" });

  return res.json({ success: true });
});

export default router;
