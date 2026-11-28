'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { fredoka } from '@/lib/fontesHome'
import { alertaErro, botaoPrincipal, botaoSecundario, campo } from '@/lib/estilos'
import { CampoFormulario } from '@/components/aluno/primeiro-acesso/CampoFormulario'
import { esqueciSenha } from '@/services/recuperacaoSenha'

const recuperarSenhaSchema = z.object({
  email: z
    .string()
    .min(1, 'O e-mail é obrigatório')
    .email('Informe um e-mail válido'),
})

type RecuperarSenhaFormData = z.infer<typeof recuperarSenhaSchema>

export function RecuperarSenhaForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RecuperarSenhaFormData>({ resolver: zodResolver(recuperarSenhaSchema) })

  const { mutate, isPending, isSuccess, data, isError } = useMutation({
    mutationFn: esqueciSenha,
  })

  if (isSuccess) {
    return (
      <div className="flex flex-col gap-5">
        <div
          role="status"
          className="rounded-2xl bg-sabia-azul-claro px-4 py-3 text-base font-semibold text-tinta"
        >
          {data.mensagem}
        </div>
        <Link href="/" className={cn(botaoSecundario, 'self-center')}>
          <ArrowLeft size={18} aria-hidden="true" />
          Voltar para o login
        </Link>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit((data) => mutate(data))}
      noValidate
      className="flex flex-col gap-5 text-left"
    >
      <CampoFormulario id="email" label="E-mail" erro={errors.email?.message}>
        {(a11y) => (
          <input
            {...a11y}
            type="email"
            autoComplete="email"
            placeholder="seu@email.com"
            className={campo}
            {...register('email')}
          />
        )}
      </CampoFormulario>

      <div role="alert" className="outline-none">
        {isError && (
          <div className={alertaErro}>Não foi possível enviar o e-mail agora. Tente novamente.</div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className={botaoSecundario}>
          <ArrowLeft size={18} aria-hidden="true" />
          Voltar para o login
        </Link>
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className={cn(botaoPrincipal, fredoka.className, 'sm:min-w-44')}
        >
          {isPending ? (
            <>
              <Loader2 size={20} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Enviando...
            </>
          ) : (
            'Enviar link'
          )}
        </button>
      </div>
    </form>
  )
}
