"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { encerrarSessao } from "@/lib/auth-helpers";

/**
 * Logout completo: apaga token e cookie, descarta o cache do React Query (para o próximo usuário
 * da aba não ver dados do anterior) e recarrega em `/` com `replace`, sem deixar a tela protegida
 * no histórico.
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    encerrarSessao();
    void queryClient.cancelQueries();
    queryClient.clear();
    window.location.replace("/");
  }, [queryClient]);
}
