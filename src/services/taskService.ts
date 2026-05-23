import { supabase } from "../lib/supabase";
import { TaskSchema } from "../types";
import type { Task, CreateTask, UpdateTask } from "../types";

// Busca todas as tarefas de uma coluna
export async function fetchTasks(columnId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("column_id", columnId)
    .order("position", { ascending: true });

  if (error) throw new Error(error.message);

  return data.map((row) => TaskSchema.parse(row));
}

// Busca TODAS as tarefas (para o board completo)
export async function fetchAllTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("position", { ascending: true });

  if (error) throw new Error(error.message);

  return data.map((row) => TaskSchema.parse(row));
}

// Cria uma nova tarefa
export async function createTask(task: CreateTask): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .insert(task)
    .select()
    .single();

  if (error) throw new Error(error.message);

  return TaskSchema.parse(data);
}

// Actualiza uma tarefa existente
export async function updateTask(
  id: string,
  updates: UpdateTask,
): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  return TaskSchema.parse(data);
}

// Move tarefa para outra coluna e actualiza posição
export async function moveTask(
  id: string,
  columnId: string,
  position: number,
): Promise<void> {
  const { error } = await supabase
    .from("tasks")
    .update({ column_id: columnId, position })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

// Elimina uma tarefa
export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) throw new Error(error.message);
}
