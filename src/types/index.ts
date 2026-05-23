import { z } from "zod";

export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const ColumnSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, "Título obrigatório").max(50),
  position: z.number().int().min(0),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Cor inválida"),
  created_at: z.string(),
});

export const TaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, "Título obrigatório").max(100),
  description: z.string().max(500).nullable(),
  column_id: z.string().uuid(),
  position: z.number().int().min(0),
  priority: z.enum(PRIORITIES),
  tags: z.array(z.string()).default([]),
  assignee: z.string().nullable(),
  due_date: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateTaskSchema = TaskSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const UpdateTaskSchema = CreateTaskSchema.partial();

export type Column = z.infer<typeof ColumnSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type CreateTask = z.infer<typeof CreateTaskSchema>;
export type UpdateTask = z.infer<typeof UpdateTaskSchema>;
