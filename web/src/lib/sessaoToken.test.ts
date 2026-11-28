import { describe, expect, it } from 'vitest'
import { destinoAcesso, perfilExigido, sessaoDoToken, type SessaoToken } from './sessaoToken'

function base64url(texto: string) {
  const bytes = new TextEncoder().encode(texto)
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function token(payload: Record<string, unknown>) {
  return `${base64url('{"alg":"HS256"}')}.${base64url(JSON.stringify(payload))}.assinatura`
}

const AGORA = 1_700_000_000_000
const futuro = AGORA / 1000 + 3600

describe('sessaoDoToken', () => {
  it('lê sub, nome com acento, role e exp', () => {
    expect(sessaoDoToken(token({ sub: '7', nome: 'João Ávila', role: 'ALUNO', exp: futuro }), AGORA)).toEqual({
      id: '7',
      nome: 'João Ávila',
      role: 'ALUNO',
      trocaSenhaObrigatoria: false,
      exp: futuro,
    })
  })

  it('reconhece a troca de senha pela claim nova e pela antiga', () => {
    expect(sessaoDoToken(token({ role: 'PROFESSOR', trocaSenhaObrigatoria: true }), AGORA)?.trocaSenhaObrigatoria).toBe(true)
    expect(sessaoDoToken(token({ role: 'PROFESSOR', mustChangePassword: true }), AGORA)?.trocaSenhaObrigatoria).toBe(true)
  })

  it('devolve null para token ausente, malformado, sem role válida ou expirado', () => {
    expect(sessaoDoToken(null)).toBeNull()
    expect(sessaoDoToken('lixo')).toBeNull()
    expect(sessaoDoToken('a.%%%.c')).toBeNull()
    expect(sessaoDoToken(token({ role: 'HACKER' }), AGORA)).toBeNull()
    expect(sessaoDoToken(token({ role: 'ALUNO', exp: AGORA / 1000 - 1 }), AGORA)).toBeNull()
  })
})

describe('perfilExigido', () => {
  it('mapeia o prefixo do módulo sem confundir prefixos parecidos', () => {
    expect(perfilExigido('/professor')).toBe('PROFESSOR')
    expect(perfilExigido('/professor/atividades/3')).toBe('PROFESSOR')
    expect(perfilExigido('/aluno/aprender')).toBe('ALUNO')
    expect(perfilExigido('/admin/professores')).toBe('ADMINISTRADOR')
    expect(perfilExigido('/alunos')).toBeNull()
    expect(perfilExigido('/perfil')).toBeNull()
    expect(perfilExigido('/')).toBeNull()
  })
})

describe('destinoAcesso', () => {
  const sessao = (role: SessaoToken['role'], trocaSenhaObrigatoria = false): SessaoToken => ({
    id: '1',
    nome: 'X',
    role,
    trocaSenhaObrigatoria,
  })

  it('aluno não entra no módulo do professor nem no admin', () => {
    expect(destinoAcesso('/professor/atividades', sessao('ALUNO'))).toBe('/aluno/aprender')
    expect(destinoAcesso('/admin/professores', sessao('ALUNO'))).toBe('/aluno/aprender')
  })

  it('professor não entra no módulo do aluno', () => {
    expect(destinoAcesso('/aluno/aprender', sessao('PROFESSOR'))).toBe('/professor/atividades')
  })

  it('libera o próprio módulo e rotas fora dos módulos', () => {
    expect(destinoAcesso('/professor/turmas', sessao('PROFESSOR'))).toBeNull()
    expect(destinoAcesso('/perfil', null)).toBeNull()
  })

  it('sem sessão vai para o login; troca pendente vai para a troca de senha', () => {
    expect(destinoAcesso('/professor/turmas', null)).toBe('/')
    expect(destinoAcesso('/aluno/aprender', sessao('ALUNO', true))).toBe('/trocar-senha')
  })
})
