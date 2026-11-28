import { useQuery } from "@tanstack/react-query";
import { listarSubmissoes } from "@/services/submissoes";
import type { StatusSubmissao } from "@/types";

/** `status` nulo lista todas; o filtro é aplicado no servidor, com paginação coerente. */
export function useSubmissoes(atividadeId: string, page: number, status: StatusSubmissao | null = null) {
  return useQuery({
    queryKey: ["submissoes", atividadeId, page, status],
    queryFn: () => listarSubmissoes(atividadeId, page, status),
    enabled: !!atividadeId,
  });
}
