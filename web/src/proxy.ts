import { NextRequest, NextResponse } from 'next/server'
import { COOKIE_SESSAO, destinoAcesso, sessaoDoToken } from '@/lib/sessaoToken'

/**
 * Barra a navegação para módulos de outro perfil antes de renderizar (sem "flash" da tela).
 * É só UX: o cookie não tem a assinatura verificada aqui; os dados continuam protegidos pelo
 * backend, que valida o JWT e a role em cada requisição.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  const token = request.cookies.get(COOKIE_SESSAO)?.value
  const sessao = sessaoDoToken(token)
  const destino = destinoAcesso(pathname, sessao)
  if (!destino) return NextResponse.next()

  const resposta = NextResponse.redirect(new URL(destino, request.url))
  // Cookie presente mas inválido/expirado: apaga (mesmo path com que foi criado).
  if (token && !sessao) resposta.cookies.set(COOKIE_SESSAO, '', { path: '/', maxAge: 0 })
  return resposta
}

export const config = {
  matcher: ['/login', '/professor/:path*', '/aluno/:path*', '/admin/:path*'],
}
