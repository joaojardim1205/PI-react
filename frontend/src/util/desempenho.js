// Regras de nota, menção, frequência e boletim — um único lugar para todas as telas.
import { idsIguais } from './ids';

export const MEDIA_APROVACAO = 6;
export const FREQUENCIA_MINIMA = 75;
export const TRIMESTRES = [1, 2, 3];

const arredondar = (valor, casas = 1) => Number(Number(valor).toFixed(casas));

// Nota de 0 a 10 de um resultado: nota manual tem prioridade; senão, % de acerto nas questões.
export function notaDoResultado(resultado) {
  if (!resultado) return null;
  if (resultado.notaManual !== null && resultado.notaManual !== undefined) return arredondar(resultado.notaManual);
  if (resultado.percentualAcerto !== null && resultado.percentualAcerto !== undefined) {
    return arredondar(resultado.percentualAcerto / 10);
  }
  return null;
}

// Menção da escala da instituição cuja faixa [notaMin, notaMax] contém a nota.
export function mencaoPorNota(nota, mencoes) {
  if (nota === null || nota === undefined) return null;
  const ordenadas = [...mencoes].sort((a, b) => b.notaMin - a.notaMin);
  return ordenadas.find((m) => nota >= m.notaMin) || ordenadas[ordenadas.length - 1] || null;
}

// Código da menção do resultado: a lançada pelo professor ou a derivada da nota.
export function mencaoDoResultado(resultado, mencoes) {
  if (!resultado) return null;
  return resultado.mencao || mencaoPorNota(notaDoResultado(resultado), mencoes)?.codigo || null;
}

export function corDaNota(nota, cores) {
  if (nota === null || nota === undefined) return cores.textoFraco;
  if (nota >= MEDIA_APROVACAO) return cores.sucesso;
  if (nota >= MEDIA_APROVACAO - 2) return cores.alerta;
  return cores.perigo;
}

export const formatarNota = (nota) => (nota === null || nota === undefined ? '—' : String(nota).replace('.', ','));

// Observação humanizada: foca em qualidades e próximos passos, não só no número.
export function observacaoAutomatica({ nome = 'O aluno', nota, acertos, total }) {
  const primeiroNome = String(nome).trim().split(/\s+/)[0] || 'O aluno';
  const detalhe = total ? ` (${acertos} de ${total} questões)` : '';
  if (nota === null || nota === undefined) {
    return `${primeiroNome} ainda não tem nota lançada nesta avaliação.`;
  }
  if (nota >= 8) {
    return `${primeiroNome} demonstrou excelente compreensão do conteúdo${detalhe}. ` +
      'Vale propor desafios complementares para aprofundar o aprendizado e manter a curiosidade.';
  }
  if (nota >= MEDIA_APROVACAO) {
    return `${primeiroNome} teve bom desempenho${detalhe}, com alguns pontos a consolidar. ` +
      'Recomenda-se revisar os tópicos em que houve dificuldade e oferecer apoio pontual.';
  }
  if (nota >= 4) {
    return `${primeiroNome} demonstra esforço${detalhe}, mas precisa de acompanhamento mais próximo. ` +
      'Sugere-se uma conversa individual para entender as dúvidas e propor atividades de reforço.';
  }
  return `${primeiroNome} apresentou dificuldades importantes nesta avaliação${detalhe}. ` +
    'É essencial uma conversa acolhedora para entender o que está acontecendo e oferecer apoio pedagógico.';
}

export function mediaPonderada(itens) {
  const validos = itens.filter((item) => item.nota !== null && item.nota !== undefined);
  const somaPesos = validos.reduce((soma, item) => soma + (Number(item.peso) || 1), 0);
  if (!somaPesos) return null;
  return arredondar(validos.reduce((soma, item) => soma + item.nota * (Number(item.peso) || 1), 0) / somaPesos);
}

export function resumoFrequencia(alunoId, frequencias) {
  const registros = frequencias.filter((f) => idsIguais(f.alunoId, alunoId));
  const faltas = registros.filter((f) => !f.presente).length;
  const aulas = registros.length;
  return { aulas, faltas, percentual: aulas ? Math.round(((aulas - faltas) / aulas) * 100) : null };
}

function situacaoDoAluno(media, frequencia) {
  if (media === null) return 'Sem notas';
  if (frequencia !== null && frequencia < FREQUENCIA_MINIMA) return 'Frequência baixa';
  return media >= MEDIA_APROVACAO ? 'Acima da média' : 'Abaixo da média';
}

// Recorta as coleções do ContextoDados para uma turma (entrada de calcularBoletim).
export function dadosDaTurma(turmaId, { alunos, avaliacoes, resultados, frequencias }) {
  return {
    alunos: alunos.filter((a) => idsIguais(a.turmaId, turmaId)),
    avaliacoes: avaliacoes.filter((a) => idsIguais(a.turmaId, turmaId)),
    resultados,
    frequencias: frequencias.filter((f) => idsIguais(f.turmaId, turmaId)),
  };
}

// Média geral e frequência média de um conjunto de linhas do boletim (turma, escola...).
export function resumoDoBoletim(linhas) {
  const comFrequencia = linhas.filter((l) => l.percentual !== null);
  return {
    media: mediaPonderada(linhas.map((l) => ({ nota: l.media, peso: 1 }))),
    frequencia: comFrequencia.length
      ? Math.round(comFrequencia.reduce((soma, l) => soma + l.percentual, 0) / comFrequencia.length)
      : null,
  };
}

/**
 * Boletim de uma turma: uma linha por aluno com média ponderada (pelo peso de cada
 * avaliação), quantidade de notas lançadas e frequência da chamada.
 * trimestre = null considera o ano todo.
 */
export function calcularBoletim({ alunos, avaliacoes, resultados, frequencias, trimestre = null }) {
  const avaliacoesPeriodo = avaliacoes.filter((a) => trimestre === null || Number(a.trimestre) === Number(trimestre));
  // Índice "avaliação:aluno" → resultado, para não varrer a lista inteira a cada célula.
  const resultadoPor = new Map(resultados.map((r) => [`${r.avaliacaoId}:${r.alunoId}`, r]));
  return alunos.map((aluno) => {
    const notas = avaliacoesPeriodo.map((avaliacao) => {
      const resultado = resultadoPor.get(`${avaliacao.id}:${aluno.id}`);
      return { avaliacao, nota: notaDoResultado(resultado), peso: avaliacao.peso };
    });
    const media = mediaPonderada(notas);
    const frequencia = resumoFrequencia(aluno.id, frequencias);
    return {
      aluno,
      notas,
      media,
      lancadas: notas.filter((n) => n.nota !== null).length,
      totalAvaliacoes: avaliacoesPeriodo.length,
      ...frequencia,
      situacao: situacaoDoAluno(media, frequencia.percentual),
    };
  });
}
