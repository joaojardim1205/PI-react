const { pool } = require('../config/bancoDados');
const { assincrono, ok } = require('../util/resposta');
const { anexarRespostas } = require('./desempenhoControlador');

// Agrupa linhas por uma coluna: Map(valor -> [linhas]).
function agruparPor(linhas, coluna) {
  const grupos = new Map();
  for (const linha of linhas) {
    const lista = grupos.get(linha[coluna]) || [];
    lista.push(linha);
    grupos.set(linha[coluna], lista);
  }
  return grupos;
}

/**
 * GET /dados-iniciais — tudo o que o app precisa, numa chamada só.
 * Devolve as linhas do banco (snake_case); o app converte em ContextoDados.
 * ADMIN enxerga todas as escolas; os demais, só a própria.
 */
const carregar = assincrono(async (req, res) => {
  const ehAdmin = req.usuario.role === 'ADMIN';
  const escola = ehAdmin ? '1 = 1' : 'instituicao_id = ?';
  const escolaTurma = ehAdmin ? '1 = 1' : 't.instituicao_id = ?';
  const valores = ehAdmin ? [] : [req.usuario.instituicaoId];
  const consultar = async (sql) => (await pool.query(sql, valores))[0];

  const [
    instituicoes, professores, coordenadores, disciplinas, turmas, alunos, tiposAvaliacao, mencoes,
    avaliacoes, conteudos, frequencias, grupos,
  ] = await Promise.all([
    consultar(`SELECT id, nome, cnpj, endereco, telefone, email, cor FROM instituicoes WHERE ${ehAdmin ? '1 = 1' : 'id = ?'} ORDER BY nome`),
    consultar(`SELECT id, instituicao_id, nome, email, disciplina FROM users
                WHERE ${escola} AND role = 'PROFESSOR' AND ativo = 1 ORDER BY nome`),
    // So o ADMIN gerencia coordenadores.
    ehAdmin
      ? consultar("SELECT id, instituicao_id, nome, email FROM users WHERE role = 'COORDENADOR' AND ativo = 1 ORDER BY nome")
      : [],
    consultar(`SELECT * FROM disciplinas WHERE ${escola} ORDER BY nome`),
    consultar(`SELECT * FROM turmas WHERE ${escola} ORDER BY nome`),
    consultar(`SELECT * FROM alunos WHERE ${escola} AND ativo = 1 ORDER BY nome`),
    consultar(`SELECT * FROM tipos_avaliacao WHERE ${escola} ORDER BY id`),
    consultar(`SELECT * FROM mencoes WHERE ${escola} ORDER BY nota_min`),
    consultar(`SELECT a.* FROM avaliacoes a JOIN turmas t ON t.id = a.turma_id
                WHERE ${escolaTurma} ORDER BY a.data_aplicacao DESC, a.id DESC`),
    consultar(`SELECT c.* FROM conteudos c JOIN turmas t ON t.id = c.turma_id
                WHERE ${escolaTurma} ORDER BY COALESCE(c.data_aula, DATE(c.created_at)) DESC, c.id DESC`),
    // Chamada e notas são as coleções que mais crescem: só as colunas que o app usa.
    consultar(`SELECT f.id, f.turma_id, f.aluno_id, f.data, f.presente, f.justificativa
                 FROM frequencias f JOIN turmas t ON t.id = f.turma_id
                WHERE ${escolaTurma} ORDER BY f.data DESC, f.aluno_id`),
    consultar(`SELECT g.* FROM grupos g JOIN turmas t ON t.id = g.turma_id WHERE ${escolaTurma} ORDER BY g.nome`),
  ]);

  const avaliacaoIds = avaliacoes.map((a) => a.id);
  const grupoIds = grupos.map((g) => g.id);
  const [questoes, resultados, integrantes] = await Promise.all([
    avaliacaoIds.length
      ? pool.query('SELECT * FROM questoes WHERE avaliacao_id IN (?) ORDER BY avaliacao_id, ordem, id', [avaliacaoIds]).then((r) => r[0])
      : [],
    avaliacaoIds.length
      ? pool.query(
        `SELECT id, avaliacao_id, aluno_id, percentual_acerto, nota_numerica, mencao, faltas, observacao_geral
           FROM desempenho_avaliacao WHERE avaliacao_id IN (?) ORDER BY id`,
        [avaliacaoIds]
      )
        .then((r) => anexarRespostas(pool, r[0]))
      : [],
    grupoIds.length
      ? pool.query('SELECT aluno_id, grupo_id FROM aluno_grupo WHERE grupo_id IN (?)', [grupoIds]).then((r) => r[0])
      : [],
  ]);

  const alunosPorTurma = agruparPor(alunos, 'turma_id');
  const questoesPorAvaliacao = agruparPor(questoes, 'avaliacao_id');
  const integrantesPorGrupo = agruparPor(integrantes, 'grupo_id');

  return ok(res, {
    instituicoes,
    professores,
    coordenadores,
    disciplinas,
    turmas: turmas.map((t) => ({ ...t, aluno_ids: (alunosPorTurma.get(t.id) || []).map((a) => a.id) })),
    alunos,
    tiposAvaliacao,
    mencoes,
    avaliacoes: avaliacoes.map((a) => ({ ...a, questoes: questoesPorAvaliacao.get(a.id) || [] })),
    resultados,
    conteudos,
    frequencias,
    grupos: grupos.map((g) => ({ ...g, aluno_ids: (integrantesPorGrupo.get(g.id) || []).map((i) => i.aluno_id) })),
  });
});

module.exports = { carregar };
