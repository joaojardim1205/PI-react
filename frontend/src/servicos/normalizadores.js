// Converte as linhas que a API devolve (snake_case, como no MySQL) para o formato do app (camelCase).
// Único lugar que conhece os nomes das colunas: se um campo mudar no backend, muda só aqui.

const numero = (valor) => (valor === null || valor === undefined || valor === '' ? null : Number(valor));
const booleano = (valor, padrao) => (valor === undefined || valor === null ? padrao : Boolean(Number(valor)));

export function normalizarInstituicao(item) {
  return {
    id: item.id,
    nome: item.nome,
    cnpj: item.cnpj || '',
    endereco: item.endereco || '',
    telefone: item.telefone || '',
    email: item.email || '',
    cor: item.cor || '#2B4A49',
  };
}

// Professores e coordenadores (ambos vêm da tabela users).
export function normalizarUsuario(item) {
  return {
    id: item.id,
    nome: item.nome,
    email: item.email,
    disciplina: item.disciplina || '',
    instituicaoId: item.instituicao_id,
  };
}

export function normalizarDisciplina(item) {
  return {
    id: item.id,
    instituicaoId: item.instituicao_id,
    nome: item.nome,
    descricao: item.descricao || '',
  };
}

export function normalizarTurma(item) {
  return {
    id: item.id,
    nome: item.nome,
    serie: item.serie || '',
    anoLetivo: numero(item.ano_letivo),
    periodo: item.periodo || '',
    descricao: item.descricao || '',
    instituicaoId: item.instituicao_id,
    disciplinaId: item.disciplina_id ?? null,
    professorId: item.professor_id ?? null,
    ativa: booleano(item.ativa, true),
    alunoIds: item.aluno_ids || [],
  };
}

export function normalizarAluno(item) {
  return {
    id: item.id,
    nome: item.nome,
    email: item.email || '',
    matricula: item.matricula,
    turmaId: item.turma_id ?? null,
    instituicaoId: item.instituicao_id,
    dataNascimento: item.data_nascimento ?? null,
    responsavelNome: item.responsavel_nome || '',
    responsavelContato: item.responsavel_contato || '',
    observacoes: item.observacoes || '',
  };
}

export function normalizarTipo(item) {
  return {
    id: item.id,
    instituicaoId: item.instituicao_id,
    nome: item.nome,
    icone: item.icone || 'document-text-outline',
    cor: item.cor || '#4D9ED5',
    modo: item.modo || 'quantitativo',
    descricao: item.descricao || '',
    removivel: booleano(item.removivel, true),
  };
}

export function normalizarMencao(item) {
  return {
    id: item.id,
    instituicaoId: item.instituicao_id,
    codigo: item.codigo,
    nome: item.nome,
    cor: item.cor || '#9B8CE8',
    notaMin: numero(item.nota_min) ?? 0,
    notaMax: numero(item.nota_max) ?? 10,
  };
}

export function normalizarQuestao(item) {
  return {
    id: item.id,
    avaliacaoId: item.avaliacao_id,
    enunciado: item.enunciado,
    competencia: item.competencia || '',
    peso: numero(item.peso) ?? 1,
    ordem: item.ordem ?? 1,
  };
}

export function normalizarAvaliacao(item) {
  return {
    id: item.id,
    titulo: item.titulo,
    descricao: item.descricao || '',
    disciplinaId: item.disciplina_id ?? null,
    professorId: item.professor_id ?? null,
    tipo: item.tipo_id ?? null,
    turmaId: item.turma_id,
    data: item.data_aplicacao,
    trimestre: Number(item.trimestre || 1),
    questoes: (item.questoes || []).map(normalizarQuestao),
    modo: item.modo || 'quantitativo',
    peso: numero(item.peso) ?? 1,
  };
}

export function normalizarConteudo(item) {
  return {
    id: item.id,
    turmaId: item.turma_id,
    professorId: item.professor_id ?? null,
    titulo: item.titulo,
    descricao: item.descricao || '',
    link: item.link || '',
    dataAula: item.data_aula ?? null,
    createdAt: item.created_at ?? null,
  };
}

export function normalizarFrequencia(item) {
  return {
    id: item.id,
    turmaId: item.turma_id,
    alunoId: item.aluno_id,
    data: item.data,
    presente: booleano(item.presente, true),
    justificativa: item.justificativa || '',
  };
}

export function normalizarGrupo(item) {
  return {
    id: item.id,
    turmaId: item.turma_id,
    nome: item.nome,
    descricao: item.descricao || '',
    alunoIds: item.aluno_ids || [],
  };
}

export function normalizarResultado(item) {
  return {
    id: item.id,
    avaliacaoId: item.avaliacao_id,
    alunoId: item.aluno_id,
    percentualAcerto: numero(item.percentual_acerto),
    notaManual: numero(item.nota_numerica),
    mencao: item.mencao || null,
    faltas: Number(item.faltas || 0),
    observacao: item.observacao_geral || '',
    respostas: item.respostas || [],
  };
}
