import { useQuery } from "@tanstack/react-query";
import { fetchColumns } from "../services/columnService";

// Chave de cache — identifica este query no TanStack Query
export const COLUMNS_KEY = ["columns"] as const;

export function useColumns() {
  return useQuery({
    queryKey: COLUMNS_KEY,
    queryFn: fetchColumns,
  });
}
