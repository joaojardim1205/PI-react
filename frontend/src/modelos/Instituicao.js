/**
 * Classe Instituicao — representa uma instituição de ensino.
 */
export class Instituicao {
  constructor({ id, nome, endereco, cor }) {
    this.id = id;
    this.nome = nome;
    this.endereco = endereco || '';
    this.cor = cor || '#2B4A49';
    this.turmas = [];
  }

  adicionarTurma(turma) {
    this.turmas.push(turma);
  }

  obterQuantidadeTurmas() {
    return this.turmas.length;
  }
}

/**
 * Classe Turma — representa uma turma escolar.
 */
export class Turma {
  constructor({ id, nome, serie, instituicaoId, alunoIds }) {
    this.id = id;
    this.nome = nome;
    this.serie = serie;
    this.instituicaoId = instituicaoId;
    this.alunoIds = alunoIds || [];
  }

  obterQuantidadeAlunos() {
    return this.alunoIds.length;
  }
}
