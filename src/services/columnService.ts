import { supabase } from "../lib/supabase";
import { ColumnSchema } from "../types";
import type { Column } from "../types";

// Busca todas as colunas ordenadas por posição
export async function fetchColumns(): Promise<Column[]> {
  const { data, error } = await supabase
    .from("columns")
    .select("*")
    .order("position", { ascending: true });

  if (error) throw new Error(error.message);

  // Valida cada linha com Zod — se a BD devolver lixo, o erro é claro
  return data.map((row) => ColumnSchema.parse(row));
}

// Actualiza a posição de uma coluna (para reordenar)
export async function updateColumnPosition(
  id: string,
  position: number,
): Promise<void> {
  const { error } = await supabase
    .from("columns")
    .update({ position })
    .eq("id", id);

  if (error) throw new Error(error.message);
}
