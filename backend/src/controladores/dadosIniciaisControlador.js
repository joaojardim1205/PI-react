const { pool } = require('../config/bancoDados');
const { assincrono, ok } = require('../util/resposta');
const { numeroOuNulo: numero, booleano } = require('../util/numeros');

function filtroInstituicao(req, alias = '') {
  if (req.usuario.role === 'ADMIN') return { sql: '', valores: [] };
  const coluna = alias ? `${alias}.instituicao_id` : 'instituicao_id';
  return { sql: ` WHERE ${coluna} = ?`, valores: [req.usuario.instituicaoId] };
}

const carregar = assincrono(async (req, res) => {
  const escopoDireto = filtroInstituicao(req);
  const escopoTurma = filtroInstituicao(req, 't');

  const [instituicoes] = await pool.query(
    req.usuario.role === 'ADMIN'
      ? 'SELECT * FROM instituicoes ORDER BY nome'
      : 'SELECT * FROM instituicoes WHERE id = ? ORDER BY nome',
    req.usuario.role === 'ADMIN' ? [] : [req.usuario.instituicaoId]
  );

  const [professores] = await pool.query(
    `SELECT id, instituicao_id, nome, email, disciplina, foto_url, ativo
       FROM users${escopoDireto.sql}${escopoDireto.sql ? ' AND' : ' WHERE'} role = 'PROFESSOR' AND ativo = 1
      ORDER BY nome`,
    escopoDireto.valores
  );

  const [disciplinas] = await pool.query(
    `SELECT * FROM disciplinas${escopoDireto.sql} ORDER BY nome`,
    escopoDireto.valores
  );
  const [turmas] = await pool.query(
    `SELECT * FROM turmas${escopoDireto.sql} ORDER BY nome`,
    escopoDireto.valores
  );
  const [alunos] = await pool.query(
    `SELECT * FROM alunos${escopoDireto.sql}${escopoDireto.sql ? ' AND' : ' WHERE'} ativo = 1 ORDER BY nome`,
    escopoDireto.valores
  );
  const [tiposAvaliacao] = await pool.query(
    `SELECT * FROM tipos_avaliacao${escopoDireto.sql} ORDER BY id`,
    escopoDireto.valores
  );
  const [mencoes] = await pool.query(
    `SELECT * FROM mencoes${escopoDireto.sql} ORDER BY nota_min`,
    escopoDireto.valores
  );
  const [avaliacoes] = await pool.query(
    `SELECT a.*
       FROM avaliacoes a
       JOIN turmas t ON t.id = a.turma_id${escopoTurma.sql}
      ORDER BY a.data_aplicacao DESC, a.id DESC`,
    escopoTurma.valores
  );

  const [conteudos] = await pool.query(
    `SELECT c.*
       FROM conteudos c
       JOIN turmas t ON t.id = c.turma_id${escopoTurma.sql}
      ORDER BY c.created_at DESC, c.id DESC`,
    escopoTurma.valores
  );

  const avaliacaoIds = avaliacoes.map((item) => item.id);
  let questoes = [];
  let desempenhos = [];
  let detalhesQuestoes = [];

  if (avaliacaoIds.length) {
    const marcadores = avaliacaoIds.map(() => '?').join(',');
    [questoes] = await pool.query(
      `SELECT * FROM questoes WHERE avaliacao_id IN (${marcadores}) ORDER BY avaliacao_id, ordem, id`,
      avaliacaoIds
    );
    [desempenhos] = await pool.query(
      `SELECT * FROM desempenho_avaliacao WHERE avaliacao_id IN (${marcadores}) ORDER BY id`,
      avaliacaoIds
    );

    const desempenhoIds = desempenhos.map((item) => item.id);
    if (desempenhoIds.length) {
      const marcadoresDesempenho = desempenhoIds.map(() => '?').join(',');
      [detalhesQuestoes] = await pool.query(
        `SELECT * FROM desempenho_questao WHERE desempenho_avaliacao_id IN (${marcadoresDesempenho}) ORDER BY id`,
        desempenhoIds
      );
    }
  }

  const questoesPorAvaliacao = new Map();
  for (const questao of questoes) {
    const lista = questoesPorAvaliacao.get(questao.avaliacao_id) || [];
    lista.push({
      id: questao.id,
      enunciado: questao.enunciado,
      competencia: questao.competencia || '',
      peso: numero(questao.peso) ?? 1,
      ordem: questao.ordem,
    });
    questoesPorAvaliacao.set(questao.avaliacao_id, lista);
  }

  const detalhePorDesempenho = new Map();
  for (const detalhe of detalhesQuestoes) {
    const lista = detalhePorDesempenho.get(detalhe.desempenho_avaliacao_id) || [];
    lista.push(detalhe);
    detalhePorDesempenho.set(detalhe.desempenho_avaliacao_id, lista);
  }

  const dados = {
    instituicoes: instituicoes.map((item) => ({
      id: item.id,
      nome: item.nome,
      cnpj: item.cnpj || '',
      endereco: item.endereco || '',
      telefone: item.telefone || '',
      email: item.email || '',
      cor: item.cor || '#2B4A49',
    })),
    professores: professores.map((item) => ({
      id: item.id,
      nome: item.nome,
      email: item.email,
      usuario: item.email,
      disciplina: item.disciplina || '',
      instituicaoId: item.instituicao_id,
      instituicoes: [item.instituicao_id],
      papel: 'professor',
      ativo: booleano(item.ativo),
      fotoUrl: item.foto_url || null,
    })),
    disciplinas: disciplinas.map((item) => ({
      id: item.id,
      instituicaoId: item.instituicao_id,
      nome: item.nome,
      descricao: item.descricao || '',
    })),
    turmas: turmas.map((item) => ({
      id: item.id,
      nome: item.nome,
      serie: item.serie || '',
      anoLetivo: item.ano_letivo ? Number(item.ano_letivo) : null,
      periodo: item.periodo || '',
      descricao: item.descricao || '',
      instituicaoId: item.instituicao_id,
      disciplinaId: item.disciplina_id,
      professorId: item.professor_id,
      ativa: booleano(item.ativa),
      alunoIds: alunos.filter((aluno) => aluno.turma_id === item.id).map((aluno) => aluno.id),
    })),
    alunos: alunos.map((item) => ({
      id: item.id,
      nome: item.nome,
      email: item.email || '',
      matricula: item.matricula,
      turmaId: item.turma_id,
      instituicaoId: item.instituicao_id,
      dataNascimento: item.data_nascimento,
      responsavelNome: item.responsavel_nome || '',
      responsavelContato: item.responsavel_contato || '',
      observacoes: item.observacoes || '',
      ativo: booleano(item.ativo),
      papel: 'aluno',
    })),
    tiposAvaliacao: tiposAvaliacao.map((item) => ({
      id: item.id,
      instituicaoId: item.instituicao_id,
      nome: item.nome,
      icone: item.icone,
      cor: item.cor,
      modo: item.modo,
      descricao: item.descricao || '',
      removivel: booleano(item.removivel),
    })),
    mencoes: mencoes.map((item) => ({
      id: item.id,
      instituicaoId: item.instituicao_id,
      codigo: item.codigo,
      nome: item.nome,
      cor: item.cor,
      notaMin: numero(item.nota_min) ?? 0,
      notaMax: numero(item.nota_max) ?? 10,
    })),
    avaliacoes: avaliacoes.map((item) => ({
      id: item.id,
      titulo: item.titulo,
      descricao: item.descricao || '',
      disciplina: item.disciplina_id || 'Geral',
      disciplinaId: item.disciplina_id,
      professorId: item.professor_id,
      tipo: item.tipo_id,
      turmaId: item.turma_id,
      data: item.data_aplicacao,
      trimestre: item.trimestre,
      questoes: questoesPorAvaliacao.get(item.id) || [],
      modo: item.modo,
      peso: numero(item.peso) ?? 1,
      publicada: booleano(item.publicada),
    })),
    resultados: desempenhos.map((item) => {
      const idsQuestoes = (questoesPorAvaliacao.get(item.avaliacao_id) || []).map((questao) => questao.id);
      const porQuestao = new Map(
        (detalhePorDesempenho.get(item.id) || []).map((detalhe) => [detalhe.questao_id, booleano(detalhe.acertou)])
      );
      return {
        id: item.id,
        avaliacaoId: item.avaliacao_id,
        alunoId: item.aluno_id,
        percentualAcerto: numero(item.percentual_acerto),
        notaManual: numero(item.nota_numerica),
        mencao: item.mencao,
        faltas: item.faltas || 0,
        status: item.status,
        observacao: item.observacao_geral || '',
        respostas: idsQuestoes.map((questaoId) => porQuestao.get(questaoId) || false),
      };
    }),
    conteudos: conteudos.map((item) => ({
      id: item.id,
      turmaId: item.turma_id,
      professorId: item.professor_id,
      titulo: item.titulo,
      descricao: item.descricao || '',
      link: item.link || '',
      createdAt: item.created_at,
    })),
  };

  return ok(res, dados);
});

module.exports = { carregar };
