import { AuthGuard } from '@/components/auth/AuthGuard'
import { ProfessorSidebar } from '@/components/layout/ProfessorSidebar'

export default function ProfessorLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={['PROFESSOR']}>
      <div className="flex min-h-screen bg-background">
        <ProfessorSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </AuthGuard>
  )
}
