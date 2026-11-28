"use client";

import { useSyncExternalStore, useMemo } from "react";
import { EVENTO_SESSAO, TOKEN_STORAGE_KEY } from "@/lib/auth-helpers";
import { sessaoDoToken } from "@/lib/sessaoToken";

// `storage` cobre outras abas; EVENTO_SESSAO cobre login/logout na própria aba.
const subscribe = (listener: () => void) => {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENTO_SESSAO, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENTO_SESSAO, listener);
  };
};

const getSnapshot = () => (typeof window !== "undefined" ? localStorage.getItem(TOKEN_STORAGE_KEY) : null);

const getServerSnapshot = () => null;

export function useAuth() {
  const tokenSalvo = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Token malformado ou expirado conta como deslogado.
  const user = useMemo(() => sessaoDoToken(tokenSalvo), [tokenSalvo]);

  return { user, token: user ? tokenSalvo : null };
}
