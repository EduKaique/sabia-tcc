package com.sabia.pedagogico.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sabia.pedagogico.model.atividade.ModoPratica;
import com.sabia.pedagogico.model.atividade.StatusAtividade;

/**
 * {@code totalAlunos}, {@code totalEntregas} e {@code mediaTurma} só vêm preenchidos no detalhe
 * ({@code GET /api/professor/atividades/{id}}); nas demais respostas são nulos.
 * {@code mediaTurma} é a média das notas corrigidas na escala de {@code pontuacaoMaxima} (nula sem correções).
 */
public record AtividadeAvaliativaProfessorResponse(
        Long id,
        String titulo,
        String descricao,
        Long turmaId,
        int pontuacaoMaxima,
        LocalDateTime dataEntrega,
        StatusAtividade status,
        LocalDateTime criadaEm,
        String gabaritoEstadoJson,
        ModoPratica modo,
        String cenarioJson,
        boolean possuiNotas,
        String turmaNome,
        Long totalAlunos,
        Long totalEntregas,
        BigDecimal mediaTurma
) {}
