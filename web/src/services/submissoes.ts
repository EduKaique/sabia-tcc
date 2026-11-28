import api from '@/lib/pedagogicoApi'
import type {
  CorrigirSubmissaoPayload,
  PageResponse,
  StatusSubmissao,
  SubmissaoAvaliativa,
  SubmissaoItem,
  SubmissaoProfessorDetalhe,
} from '@/types'

import type { RelatorioIa, RelatorioProfessor, RelatorioRequest } from '@/types'

export async function salvarRelatorioIa(id: string, relatorio: RelatorioIa): Promise<RelatorioIa> {
  const { data } = await api.put<RelatorioIa>(`/api/professor/submissoes/${id}/relatorio-ia`, relatorio)
  return data
}

export async function removerRelatorioIa(id: string): Promise<void> {
  await api.delete(`/api/professor/submissoes/${id}/relatorio-ia`)
}

export async function listarSubmissoes(
  atividadeId: string,
  page = 0,
  status: StatusSubmissao | null = null,
): Promise<PageResponse<SubmissaoItem>> {
  const { data } = await api.get<PageResponse<SubmissaoItem>>(
    `/api/professor/atividades/${atividadeId}/submissoes`,
    { params: { page, ...(status ? { status } : {}) } },
  )
  return data
}

export async function buscarSubmissaoProfessor(id: string): Promise<SubmissaoProfessorDetalhe> {
  const { data } = await api.get<SubmissaoProfessorDetalhe>(`/api/professor/submissoes/${id}`)
  return data
}

export async function corrigirSubmissao(
  id: string,
  payload: CorrigirSubmissaoPayload,
): Promise<SubmissaoAvaliativa> {
  const { data } = await api.post<SubmissaoAvaliativa>(
    `/api/professor/submissoes/${id}/corrigir`,
    payload,
  )
  return data
}

export async function buscarRelatorioProfessor(
  request: RelatorioRequest = {},
): Promise<RelatorioProfessor> {
  const { data } = await api.get<RelatorioProfessor>('/api/professor/relatorio', {
    params: {
      tipo: request.tipo,
      turmaId: request.turmaId,
      atividadeId: request.atividadeId,
      dataInicio: request.dataInicio,
      dataFim: request.dataFim,
      incluirDetalhes: request.incluirDetalhes ?? true,
    },
  })
  return data
}
