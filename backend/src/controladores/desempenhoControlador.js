const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('../util/resposta');
const { numeroOuNulo } = require('../util/numeros');
const { ESCOPO } = require('../util/crud');

const STATUS_VALIDOS = ['PENDENTE', 'EM_ANALISE', 'CONCLUIDO'];

/**
 * Acrescenta a cada linha de desempenho_avaliacao o campo `respostas`: certo/errado
 * por questao, na ordem das questoes da avaliacao. Duas consultas para o lote inteiro.
 */
async function anexarRespostas(conexao, linhas) {
  if (!linhas.length) return [];
  const [questoes] = await conexao.query(
    'SELECT id, avaliacao_id FROM questoes WHERE avaliacao_id IN (?) ORDER BY ordem, id',
    [[...new Set(linhas.map((l) => l.avaliacao_id))]]
  );
  const [detalhes] = await conexao.query(
    'SELECT desempenho_avaliacao_id, questao_id, acertou FROM desempenho_questao WHERE desempenho_avaliacao_id IN (?)',
    [linhas.map((l) => l.id)]
  );

  const questoesPorAvaliacao = new Map();
  for (const q of questoes) {
    questoesPorAvaliacao.set(q.avaliacao_id, [...(questoesPorAvaliacao.get(q.avaliacao_id) || []), q.id]);
  }
  const acertou = new Set(detalhes.filter((d) => d.acertou).map((d) => `${d.desempenho_avaliacao_id}:${d.questao_id}`));

  return linhas.map((linha) => ({
    ...linha,
    respostas: (questoesPorAvaliacao.get(linha.avaliacao_id) || []).map((questaoId) => acertou.has(`${linha.id}:${questaoId}`)),
  }));
}

// Restringe desempenho_avaliacao a escola do usuario (sem filtro para o ADMIN).
function escopo(req) {
  if (req.usuario.role === 'ADMIN') return { sql: '', valores: [] };
  return { sql: ` AND da.avaliacao_id IN (${ESCOPO.avaliacoes})`, valores: [req.usuario.instituicaoId] };
}

// GET /desempenhos?avaliacao_id=&aluno_id=
const listar = assincrono(async (req, res) => {
  const { sql, valores } = escopo(req);
  const filtros = [];
  const parametros = [];
  for (const campo of ['avaliacao_id', 'aluno_id']) {
    if (req.query[campo]) { filtros.push(` AND da.${campo} = ?`); parametros.push(req.query[campo]); }
  }
  const [linhas] = await pool.query(
    `SELECT da.* FROM desempenho_avaliacao da WHERE 1 = 1${filtros.join('')}${sql} ORDER BY da.id`,
    [...parametros, ...valores]
  );
  return ok(res, await anexarRespostas(pool, linhas));
});

const obter = assincrono(async (req, res) => {
  const { sql, valores } = escopo(req);
  const [linhas] = await pool.query(`SELECT da.* FROM desempenho_avaliacao da WHERE da.id = ?${sql}`, [req.params.id, ...valores]);
  if (!linhas[0]) return erro(res, 'Desempenho nao encontrado.', 404);
  return ok(res, (await anexarRespostas(pool, linhas))[0]);
});

/**
 * POST /desempenhos — lanca (ou atualiza) a nota de um aluno numa avaliacao.
 * Corpo: { avaliacao_id, aluno_id, nota_numerica?, mencao?, faltas?, status?, observacao_geral?,
 *          respostas?: [true, false, ...] } — respostas na ordem das questoes; o % de acerto e calculado.
 */
const salvar = assincrono(async (req, res) => {
  const { avaliacao_id: avaliacaoId, aluno_id: alunoId } = req.body;
  const notaNumerica = numeroOuNulo(req.body.nota_numerica);
  const faltas = Number(req.body.faltas || 0);
  const status = req.body.status || 'CONCLUIDO';
  const respostas = Array.isArray(req.body.respostas) ? req.body.respostas : null;

  if (!avaliacaoId || !alunoId) return erro(res, 'Informe avaliacao_id e aluno_id.', 400);
  if (notaNumerica !== null && (notaNumerica < 0 || notaNumerica > 10)) return erro(res, 'A nota deve estar entre 0 e 10.', 400);
  if (!Number.isInteger(faltas) || faltas < 0) return erro(res, 'Faltas deve ser um inteiro nao negativo.', 400);
  if (!STATUS_VALIDOS.includes(status)) return erro(res, `Status invalido (use ${STATUS_VALIDOS.join(', ')}).`, 400);

  const ehAdmin = req.usuario.role === 'ADMIN';
  const [[avaliacao]] = await pool.query(
    `SELECT id FROM avaliacoes WHERE id = ?${ehAdmin ? '' : ` AND id IN (${ESCOPO.avaliacoes})`}`,
    ehAdmin ? [avaliacaoId] : [avaliacaoId, req.usuario.instituicaoId]
  );
  if (!avaliacao) return erro(res, 'Avaliacao nao encontrada.', 404);
  const [[aluno]] = await pool.query(
    `SELECT id FROM alunos WHERE id = ? AND ativo = 1${ehAdmin ? '' : ' AND instituicao_id = ?'}`,
    ehAdmin ? [alunoId] : [alunoId, req.usuario.instituicaoId]
  );
  if (!aluno) return erro(res, 'Aluno nao encontrado.', 404);

  // Certo/errado por questao, casado com as questoes da avaliacao na ordem.
  let detalhes = null;
  let percentualAcerto = null;
  if (respostas) {
    const [questoes] = await pool.query('SELECT id FROM questoes WHERE avaliacao_id = ? ORDER BY ordem, id', [avaliacaoId]);
    detalhes = questoes.map((q, i) => [q.id, respostas[i] ? 1 : 0]);
    if (detalhes.length) {
      const acertos = detalhes.filter(([, certo]) => certo).length;
      percentualAcerto = Number(((acertos / detalhes.length) * 100).toFixed(2));
    }
  }

  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    await conexao.query(
      `INSERT INTO desempenho_avaliacao
         (avaliacao_id, aluno_id, percentual_acerto, nota_numerica, mencao, faltas, status, observacao_geral)
       VALUES (?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         percentual_acerto = VALUES(percentual_acerto), nota_numerica = VALUES(nota_numerica),
         mencao = VALUES(mencao), faltas = VALUES(faltas), status = VALUES(status),
         observacao_geral = VALUES(observacao_geral)`,
      [avaliacaoId, alunoId, percentualAcerto, notaNumerica, req.body.mencao || null, faltas, status, req.body.observacao_geral ?? null]
    );
    const [[{ id }]] = await conexao.query(
      'SELECT id FROM desempenho_avaliacao WHERE avaliacao_id = ? AND aluno_id = ?',
      [avaliacaoId, alunoId]
    );
    if (detalhes) {
      await conexao.query('DELETE FROM desempenho_questao WHERE desempenho_avaliacao_id = ?', [id]);
      if (detalhes.length) {
        await conexao.query(
          'INSERT INTO desempenho_questao (desempenho_avaliacao_id, questao_id, acertou) VALUES ?',
          [detalhes.map(([questaoId, certo]) => [id, questaoId, certo])]
        );
      }
    }
    await conexao.commit();

    const [linhas] = await pool.query('SELECT * FROM desempenho_avaliacao WHERE id = ?', [id]);
    return ok(res, (await anexarRespostas(pool, linhas))[0], 201);
  } catch (e) {
    await conexao.rollback();
    throw e;
  } finally {
    conexao.release();
  }
});

const remover = assincrono(async (req, res) => {
  const { sql, valores } = escopo(req);
  const [resultado] = await pool.query(
    `DELETE da FROM desempenho_avaliacao da WHERE da.id = ?${sql}`, [req.params.id, ...valores]
  );
  if (!resultado.affectedRows) return erro(res, 'Desempenho nao encontrado.', 404);
  return ok(res, { removido: true });
});

module.exports = { listar, obter, salvar, remover, anexarRespostas };
