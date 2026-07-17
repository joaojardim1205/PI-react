/**
 * Classe base Usuario — representa um usuário do sistema.
 * Segue princípios de POO: encapsulamento e herança.
 */
export class Usuario {
  constructor({ id, nome, email, usuario, senha, papel }) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.usuario = usuario;
    this.senha = senha;
    this.papel = papel; // 'professor' | 'admin' | 'aluno'
  }

  obterIniciais() {
    if (!this.nome) return '?';
    const partes = this.nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
    return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toUpperCase();
  }

  ehProfessor() { return this.papel === 'professor'; }
  ehAdmin()     { return this.papel === 'admin'; }
  ehAluno()     { return this.papel === 'aluno'; }
}

/**
 * Classe Professor — estende Usuario.
 */
export class Professor extends Usuario {
  constructor(dados) {
    super({ ...dados, papel: 'professor' });
    this.instituicoes = dados.instituicoes || [];
    this.disciplina = dados.disciplina || '';
  }

  adicionarInstituicao(instituicaoId) {
    if (!this.instituicoes.includes(instituicaoId)) {
      this.instituicoes.push(instituicaoId);
    }
  }
}

/**
 * Classe Admin — estende Usuario (coordenador).
 */
export class Admin extends Usuario {
  constructor(dados) {
    super({ ...dados, papel: 'admin' });
    this.instituicaoId = dados.instituicaoId;
  }
}

/**
 * Classe Aluno — estende Usuario.
 */
export class Aluno extends Usuario {
  constructor(dados) {
    super({ ...dados, papel: 'aluno' });
    this.turmaId = dados.turmaId;
    this.matricula = dados.matricula;
  }
}
