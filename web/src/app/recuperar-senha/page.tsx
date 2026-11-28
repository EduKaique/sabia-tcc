import type { Metadata } from 'next'
import { HomeShell } from '@/components/home/HomeShell'
import { RecuperarSenhaForm } from '@/components/auth/RecuperarSenhaForm'
import { cn } from '@/lib/utils'
import { fredoka } from '@/lib/fontesHome'
import styles from '@/styles/home.module.css'

export const metadata: Metadata = {
  title: 'Recuperar senha | Sabiá',
}

export default function RecuperarSenhaPage() {
  return (
    <HomeShell>
      <section
        aria-label="Recuperar senha"
        className={cn(
          styles.rise,
          'mx-auto w-full max-w-md rounded-[2rem] border-2 border-tinta bg-white p-5 text-left shadow-[0_6px_0_#1e2546] sm:max-w-lg sm:p-7',
        )}
      >
        <h2 className={cn(fredoka.className, 'mb-2 text-center text-2xl font-bold text-tinta sm:text-[1.75rem]')}>
          Recuperar senha
        </h2>
        <p className="mb-5 text-center text-base font-medium text-tinta-apoio">
          Informe seu e-mail cadastrado e enviaremos um link para você redefinir a senha.
        </p>
        <RecuperarSenhaForm />
      </section>
    </HomeShell>
  )
}
