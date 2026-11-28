'use client'

import { usePathname } from 'next/navigation'
import { AuthGuard } from '@/components/auth/AuthGuard'
import { AlunoNavbar } from '@/components/layout/AlunoNavbar'
import { cn } from '@/lib/utils'
import { nunito } from '@/lib/fontesHome'

// Fora do componente: referência estável para as dependências do efeito do AuthGuard.
const ALUNO: ['ALUNO'] = ['ALUNO']

export default function AlunoLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Editores (atividade e lição): tela cheia, sem navbar.
  if (pathname?.endsWith('/editor')) {
    return (
      <AuthGuard allowedRoles={ALUNO}>
        <div className={cn(nunito.className, 'h-screen w-screen overflow-hidden flex flex-col bg-[#f6f9ff] text-tinta')}>
          {children}
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard allowedRoles={ALUNO}>
      <div
        className={cn(
          nunito.className,
          'flex min-h-screen flex-col bg-linear-to-b from-[#e8f5ff] via-[#f6f9ff] to-[#fff7e6] text-tinta',
        )}
      >
        <AlunoNavbar />
        <main className="flex-1">{children}</main>
      </div>
    </AuthGuard>
  )
}
