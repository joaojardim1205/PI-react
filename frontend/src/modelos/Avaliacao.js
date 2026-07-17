/**
 * Classe Questao — representa uma questão de uma avaliação.
 */
export class Questao {
  constructor({ id, enunciado, respostaCorreta }) {
    this.id = id;
    this.enunciado = enunciado;
    this.respostaCorreta = respostaCorreta;
  }
}

/**
 * Classe TipoAvaliacao — representa um tipo de avaliação personalizável.
 * O professor pode criar quantos tipos quiser (prova, trabalho, redação,
 * seminário, projeto, autoavaliação, etc.), escolhendo nome, ícone, cor
 * e o modo de avaliação (quantitativo, qualitativo ou ambos).
 */
export class TipoAvaliacao {
  constructor({ id, nome, icone, cor, modo, descricao, removivel }) {
    this.id = id;
    this.nome = nome;
    this.icone = icone || 'document-text-outline';
    this.cor = cor || '#4D9ED5';
    // modo: 'quantitativo' | 'qualitativo' | 'misto'
    this.modo = modo || 'quantitativo';
    this.descricao = descricao || '';
    this.removivel = removivel !== false; // tipos padrão não removíveis
  }
}

/**
 * Classe Avaliacao — representa uma avaliação.
 * O campo `tipo` agora referencia um TipoAvaliacao (por id) — totalmente flexível.
 */
export class Avaliacao {
  constructor({ id, titulo, disciplina, tipo, turmaId, data, trimestre, questoes, modo, peso }) {
    this.id = id;
    this.titulo = titulo;
    this.disciplina = disciplina;
    this.tipo = tipo; // id do TipoAvaliacao (ex.: 'prova', 'seminario'...)
    this.turmaId = turmaId;
    this.data = data;
    this.trimestre = trimestre || 1;
    this.questoes = questoes || [];
    // modo de avaliação herdado/sobrescrito: 'quantitativo' | 'qualitativo' | 'misto'
    this.modo = modo || 'quantitativo';
    this.peso = peso || 1;
  }

  obterTotalQuestoes() {
    return this.questoes.length;
  }
}

/**
 * Classe ResultadoAvaliacao — resultado de um aluno em uma avaliação.
 * Suporta avaliação QUANTITATIVA (nota numérica) e QUALITATIVA (menção
 * como ND/ED/D/PD), além da observação humanizada.
 */
export class ResultadoAvaliacao {
  constructor({ id, avaliacaoId, alunoId, respostas, faltas, observacao, notaManual, mencao }) {
    this.id = id;
    this.avaliacaoId = avaliacaoId;
    this.alunoId = alunoId;
    // respostas: array de booleanos (true = correta, false = errada)
    this.respostas = respostas || [];
    this.faltas = faltas || 0;
    this.observacao = observacao || '';
    // notaManual: nota numérica (0-10) atribuída diretamente pelo professor
    this.notaManual = (notaManual === undefined || notaManual === null) ? null : notaManual;
    // mencao: código qualitativo (ex.: 'ND', 'ED', 'D', 'PD' ou personalizado)
    this.mencao = mencao || null;
  }

  obterQuantidadeCorretas() {
    return this.respostas.filter(Boolean).length;
  }

  obterTotal() {
    return this.respostas.length;
  }

  obterNota() {
    const total = this.obterTotal();
    if (total === 0) return 0;
    return Math.round((this.obterQuantidadeCorretas() / total) * 100);
  }

  // Nota em escala de 0 a 10 (prioriza nota manual quando definida)
  obterNota10() {
    if (this.notaManual !== null && this.notaManual !== undefined) {
      return Number(Number(this.notaManual).toFixed(1));
    }
    const total = this.obterTotal();
    if (total === 0) return 0;
    return Number(((this.obterQuantidadeCorretas() / total) * 10).toFixed(1));
  }

  // Deriva uma menção qualitativa a partir da nota (caso não haja menção manual)
  obterMencaoAutomatica() {
    const nota = this.obterNota10();
    if (nota >= 8.5) return 'PD';
    if (nota >= 6)   return 'D';
    if (nota >= 4)   return 'ED';
    return 'ND';
  }

  obterMencao() {
    return this.mencao || this.obterMencaoAutomatica();
  }

  /**
   * Gera observação automática baseada no desempenho.
   * Núcleo da avaliação humanizada: foca em qualidades, não só em números.
   */
  gerarObservacaoAutomatica(nomeAluno = 'O aluno') {
    const nota = this.obterNota();
    const corretas = this.obterQuantidadeCorretas();
    const total = this.obterTotal();
    const nome = nomeAluno.split(' ')[0];

    if (nota >= 80) {
      return `${nome} demonstrou excelente compreensão do conteúdo, acertando ${corretas} de ${total} questões. ` +
             `Continue incentivando a curiosidade e o pensamento crítico nas próximas atividades. ` +
             `Sugere-se propor desafios complementares para aprofundar o aprendizado.`;
    }
    if (nota >= 60) {
      return `${nome} apresentou bom desempenho, com ${corretas} acertos em ${total} questões. ` +
             `Identificam-se pontos de evolução em algumas áreas. Recomenda-se revisar os tópicos relacionados ` +
             `às questões com dificuldade e oferecer suporte personalizado para consolidar o aprendizado.`;
    }
    if (nota >= 40) {
      return `${nome} obteve ${corretas} acertos em ${total} questões e demonstra esforço, mas necessita de ` +
             `acompanhamento mais próximo. Sugere-se conversa individual para identificar dúvidas, ` +
             `revisar conceitos-chave e propor atividades de reforço de forma acolhedora.`;
    }
    return `${nome} apresentou dificuldades importantes nesta avaliação (${corretas}/${total}). ` +
           `É essencial conversar com o aluno de forma empática para entender suas dificuldades, ` +
           `oferecer apoio pedagógico e emocional, e reforçar que a aprendizagem é um processo contínuo.`;
  }

  definirObservacao(texto) {
    this.observacao = texto;
  }
}
