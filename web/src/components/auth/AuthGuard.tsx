'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { encerrarSessao } from '@/lib/auth-helpers'
import { HOME_POR_PERFIL, ROTA_TROCAR_SENHA, type Perfil } from '@/lib/sessaoToken'

const subscribeNoop = () => () => {}

/**
 * Guarda do módulo: exige sessão válida (token não expirado), sem troca de senha pendente e com
 * um dos perfis permitidos. O proxy já barra no servidor; esta é a mesma regra no cliente
 * (cobre sessão encerrada em outra aba e token só no localStorage). O backend valida de novo.
 */
export function AuthGuard({
  children,
  allowedRoles,
}: {
  children: React.ReactNode
  allowedRoles: Perfil[]
}) {
  const router = useRouter()
  const { user } = useAuth()
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )

  useEffect(() => {
    if (!hydrated) return

    if (!user) {
      encerrarSessao()
      router.replace('/')
      return
    }

    if (user.trocaSenhaObrigatoria) {
      router.replace(ROTA_TROCAR_SENHA)
      return
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(HOME_POR_PERFIL[user.role])
    }
  }, [allowedRoles, hydrated, router, user])

  if (!hydrated || !user || user.trocaSenhaObrigatoria || !allowedRoles.includes(user.role)) {
    return null
  }
  return children
}
