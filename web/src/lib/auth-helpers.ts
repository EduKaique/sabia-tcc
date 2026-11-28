import Cookies from "js-cookie";
import type { AxiosInstance } from "axios";
import type { LoginResponse } from "@/services/auth";
import { COOKIE_SESSAO, HOME_POR_PERFIL, ROTA_TROCAR_SENHA, sessaoDoToken } from "@/lib/sessaoToken";

export { ROTA_TROCAR_SENHA };

export const TOKEN_STORAGE_KEY = "token";
/** Disparado na própria aba ao salvar/encerrar a sessão (o evento `storage` só chega às outras abas). */
export const EVENTO_SESSAO = "sabia:sessao";

/** Mesmos atributos na criação e na remoção: o navegador só apaga o cookie se nome/path/domain baterem. */
function atributosCookie(): Cookies.CookieAttributes {
  return {
    path: "/",
    sameSite: "strict",
    // Pelo protocolo real: acessado por HTTP (antes do certificado), um cookie secure
    // não seria gravado e o login entraria em loop.
    secure: typeof window !== "undefined" && window.location.protocol === "https:",
  };
}

function avisarMudancaSessao() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENTO_SESSAO));
}

export function salvarToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
  const exp = sessaoDoToken(token)?.exp;
  Cookies.set(COOKIE_SESSAO, token, {
    ...atributosCookie(),
    // Acompanha a validade do JWT; sem `exp`, 1 dia.
    expires: exp ? new Date(exp * 1000) : 1,
  });
  avisarMudancaSessao();
}

/** Só apaga os dados de sessão. Para o logout completo (cache + navegação) use `useLogout`. */
export function encerrarSessao() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
  Cookies.remove(COOKIE_SESSAO, atributosCookie());
  avisarMudancaSessao();
}

export function redirecionarPorPerfil(
  data: LoginResponse,
  router: { push: (path: string) => void }
) {
  if (data.trocaSenhaObrigatoria) {
    router.push(ROTA_TROCAR_SENHA);
    return;
  }
  router.push(HOME_POR_PERFIL[data.role]);
}

/** 403 com `codigo: "SENHA_TEMPORARIA"`: o backend exige a troca de senha antes de qualquer ação. */
export function ehErroSenhaTemporaria(err: unknown): boolean {
  const resposta = (err as { response?: { status?: number; data?: { codigo?: string } } })?.response;
  return resposta?.status === 403 && resposta.data?.codigo === "SENHA_TEMPORARIA";
}

/** Leva para a troca de senha quando qualquer chamada da instância recebe 403 SENHA_TEMPORARIA. */
export function registrarRedirecionamentoSenhaTemporaria(instancia: AxiosInstance) {
  instancia.interceptors.response.use(undefined, (err) => {
    if (
      ehErroSenhaTemporaria(err) &&
      typeof window !== "undefined" &&
      window.location.pathname !== ROTA_TROCAR_SENHA
    ) {
      window.location.href = ROTA_TROCAR_SENHA;
    }
    return Promise.reject(err);
  });
}
