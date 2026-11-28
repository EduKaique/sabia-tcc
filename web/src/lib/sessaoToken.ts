// Leitura do JWT sem dependências de navegador: roda no proxy (servidor) e no cliente.
// NÃO verifica a assinatura (o web não tem o JWT_SECRET). Serve só para decidir navegação;
// quem autoriza de fato é o backend (gateway + Spring Security), que valida token e role.

export type Perfil = 'PROFESSOR' | 'ALUNO' | 'ADMINISTRADOR'

export const COOKIE_SESSAO = 'sabia_token'
export const ROTA_TROCAR_SENHA = '/trocar-senha'

export const HOME_POR_PERFIL: Record<Perfil, string> = {
  ADMINISTRADOR: '/admin/professores',
  PROFESSOR: '/professor/atividades',
  ALUNO: '/aluno/aprender',
}

/** Prefixo de rota → perfil que pode acessá-lo. */
const PERFIL_POR_PREFIXO: Array<[string, Perfil]> = [
  ['/professor', 'PROFESSOR'],
  ['/aluno', 'ALUNO'],
  ['/admin', 'ADMINISTRADOR'],
]

export interface SessaoToken {
  id: string
  nome: string
  role: Perfil
  /** Troca de senha pendente: o backend recusa tudo (403 SENHA_TEMPORARIA) até a troca. */
  trocaSenhaObrigatoria: boolean
  /** Expiração em segundos (claim `exp`); ausente = sem expiração conhecida. */
  exp?: number
}

/** Payload do JWT é base64url e o JSON é UTF-8 (nomes com acento): `atob` puro não basta. */
export function decodificarPayload(token: string): Record<string, unknown> {
  const parte = token.split('.')[1]
  if (!parte) throw new Error('token malformado')
  const base64 = parte.replace(/-/g, '+').replace(/_/g, '/')
  const comPadding = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
  const bytes = Uint8Array.from(atob(comPadding), (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

function ehPerfil(valor: unknown): valor is Perfil {
  return valor === 'PROFESSOR' || valor === 'ALUNO' || valor === 'ADMINISTRADOR'
}

/** Sessão do token, ou null se malformado, sem role conhecida ou expirado em `agoraMs`. */
export function sessaoDoToken(token: string | null | undefined, agoraMs = Date.now()): SessaoToken | null {
  if (!token) return null
  try {
    const payload = decodificarPayload(token)
    if (!ehPerfil(payload.role)) return null
    const exp = typeof payload.exp === 'number' ? payload.exp : undefined
    if (exp !== undefined && exp * 1000 <= agoraMs) return null
    return {
      id: String(payload.sub ?? ''),
      nome: typeof payload.nome === 'string' ? payload.nome : '',
      role: payload.role,
      // mustChangePassword: nome antigo da claim, ainda presente em tokens emitidos antes do rename.
      trocaSenhaObrigatoria: payload.trocaSenhaObrigatoria === true || payload.mustChangePassword === true,
      exp,
    }
  } catch {
    return null
  }
}

/** Perfil exigido pelo caminho, ou null se a rota não pertence a um módulo protegido. */
export function perfilExigido(pathname: string): Perfil | null {
  for (const [prefixo, perfil] of PERFIL_POR_PREFIXO) {
    if (pathname === prefixo || pathname.startsWith(`${prefixo}/`)) return perfil
  }
  return null
}

/**
 * Para onde redirecionar quem abre `pathname` com essa sessão; null = pode seguir.
 * Sem sessão válida → `/` (login). Troca pendente → troca de senha. Perfil errado → home do próprio perfil.
 */
export function destinoAcesso(pathname: string, sessao: SessaoToken | null): string | null {
  const exigido = perfilExigido(pathname)
  if (!exigido) return null
  if (!sessao) return '/'
  if (sessao.trocaSenhaObrigatoria) return ROTA_TROCAR_SENHA
  if (sessao.role !== exigido) return HOME_POR_PERFIL[sessao.role]
  return null
}
