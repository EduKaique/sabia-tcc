package com.sabia.pedagogico.mapper;

import com.sabia.pedagogico.dto.response.AtividadeAvaliativaProfessorResponse;
import com.sabia.pedagogico.model.atividade.AtividadeAvaliativa;

import java.math.BigDecimal;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, unmappedSourcePolicy = ReportingPolicy.IGNORE)
public interface AtividadeAvaliativaMapper {

    @Mapping(target = "turmaId", source = "atividade.turma.id")
    @Mapping(target = "turmaNome", source = "atividade.turma.nome")
    @Mapping(target = "modo", source = "atividade.modo", defaultValue = "BLOCOS")
    @Mapping(target = "possuiNotas", source = "possuiNotas")
    @Mapping(target = "totalAlunos", ignore = true)
    @Mapping(target = "totalEntregas", ignore = true)
    @Mapping(target = "mediaTurma", ignore = true)
    AtividadeAvaliativaProfessorResponse toProfessorResponse(AtividadeAvaliativa atividade, boolean possuiNotas);

    /** Detalhe da atividade, com os agregados de entregas e notas da turma. */
    @Mapping(target = "id", source = "atividade.id")
    @Mapping(target = "turmaId", source = "atividade.turma.id")
    @Mapping(target = "turmaNome", source = "atividade.turma.nome")
    @Mapping(target = "modo", source = "atividade.modo", defaultValue = "BLOCOS")
    @Mapping(target = "possuiNotas", source = "possuiNotas")
    @Mapping(target = "totalAlunos", source = "totalAlunos")
    @Mapping(target = "totalEntregas", source = "totalEntregas")
    @Mapping(target = "mediaTurma", source = "mediaTurma")
    AtividadeAvaliativaProfessorResponse toProfessorDetalheResponse(
            AtividadeAvaliativa atividade,
            boolean possuiNotas,
            long totalAlunos,
            long totalEntregas,
            BigDecimal mediaTurma);
}
