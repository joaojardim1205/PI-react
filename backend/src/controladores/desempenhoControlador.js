const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('../util/resposta');
const { numeroOuNulo } = require('../util/numeros');

function normalizarCabecalho(item, respostas = []) {
  return {
    id: item.id,
    avaliacaoId: item.avaliacao_id,
    alunoId: item.aluno_id,
    percentualAcerto: numeroOuNulo(item.percentual_acerto),
    notaManual: numeroOuNulo(item.nota_numerica),
    mencao: item.mencao,
    faltas: Number(item.faltas || 0),
    status: item.status,
    observacao: item.observacao_geral || '',
    respostas,
  };
}

// Normaliza um lote de linhas de uma so vez (2 consultas no total, nao 2 por linha).
async function normalizarLote(conexao, linhas) {
  if (!linhas.length) return [];

  const avaliacaoIds = [...new Set(linhas.map((linha) => linha.avaliacao_id))];
  const desempenhoIds = linhas.map((linha) => linha.id);
  const marcadoresAvaliacao = avaliacaoIds.map(() => '?').join(',');
  const marcadoresDesempenho = desempenhoIds.map(() => '?').join(',');

  const [questoes] = await conexao.query(
    `SELECT id, avaliacao_id FROM questoes WHERE avaliacao_id IN (${marcadoresAvaliacao}) ORDER BY ordem, id`,
    avaliacaoIds
  );
  const [detalhes] = await conexao.query(
    `SELECT desempenho_avaliacao_id, questao_id, acertou
       FROM desempenho_questao
      WHERE desempenho_avaliacao_id IN (${marcadoresDesempenho})`,
    desempenhoIds
  );

  const questaoIdsPorAvaliacao = new Map();
  for (const questao of questoes) {
    const lista = questaoIdsPorAvaliacao.get(questao.avaliacao_id) || [];
    lista.push(questao.id);
    questaoIdsPorAvaliacao.set(questao.avaliacao_id, lista);
  }
  const acertoPorDesempenhoQuestao = new Map();
  for (const detalhe of detalhes) {
    acertoPorDesempenhoQuestao.set(`${detalhe.desempenho_avaliacao_id}:${detalhe.questao_id}`, Boolean(detalhe.acertou));
  }

  return linhas.map((linha) => {
    const idsQuestoes = questaoIdsPorAvaliacao.get(linha.avaliacao_id) || [];
    const respostas = idsQuestoes.map((questaoId) => acertoPorDesempenhoQuestao.get(`${linha.id}:${questaoId}`) || false);
    return normalizarCabecalho(linha, respostas);
  });
}

async function buscarNormalizado(conexao, id) {
  const [linhas] = await conexao.query('SELECT * FROM desempenho_avaliacao WHERE id = ?', [id]);
  if (!linhas[0]) return null;
  const [resultado] = await normalizarLote(conexao, linhas);
  return resultado;
}

// Escopa por instituicao (via avaliacoes -> turmas) para quem nao e ADMIN.
function filtroInstituicao(req) {
  if (req.usuario.role === 'ADMIN') return { sql: '', valores: [] };
  return { sql: 't.instituicao_id = ?', valores: [req.usuario.instituicaoId] };
}

const listar = assincrono(async (req, res) => {
  const filtros = [];
  const valores = [];
  if (req.query.avaliacao_id) { filtros.push('da.avaliacao_id = ?'); valores.push(req.query.avaliacao_id); }
  if (req.query.aluno_id) { filtros.push('da.aluno_id = ?'); valores.push(req.query.aluno_id); }
  const escopo = filtroInstituicao(req);
  if (escopo.sql) filtros.push(escopo.sql);
  valores.push(...escopo.valores);
  const onde = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';
  const [linhas] = await pool.query(
    `SELECT da.*
       FROM desempenho_avaliacao da
       JOIN avaliacoes a ON a.id = da.avaliacao_id
       JOIN turmas t ON t.id = a.turma_id
      ${onde} ORDER BY da.id`,
    valores
  );
  return ok(res, await normalizarLote(pool, linhas));
});

const obter = assincrono(async (req, res) => {
  const escopo = filtroInstituicao(req);
  const filtros = ['da.id = ?'];
  if (escopo.sql) filtros.push(escopo.sql);
  const valores = [req.params.id, ...escopo.valores];
  const [linhas] = await pool.query(
    `SELECT da.*
       FROM desempenho_avaliacao da
       JOIN avaliacoes a ON a.id = da.avaliacao_id
       JOIN turmas t ON t.id = a.turma_id
      WHERE ${filtros.join(' AND ')}`,
    valores
  );
  if (!linhas[0]) return erro(res, 'Desempenho nao encontrado.', 404);
  const [resultado] = await normalizarLote(pool, linhas);
  return ok(res, resultado);
});

const salvar = assincrono(async (req, res) => {
  const avaliacaoId = req.body.avaliacao_id ?? req.body.avaliacaoId;
  const alunoId = req.body.aluno_id ?? req.body.alunoId;
  const notaNumerica = numeroOuNulo(req.body.nota_numerica ?? req.body.notaManual);
  const mencao = req.body.mencao || null;
  const faltas = Number(req.body.faltas || 0);
  const status = req.body.status || 'CONCLUIDO';
  const observacaoGeral = req.body.observacao_geral ?? req.body.observacao ?? null;
  const respostas = Array.isArray(req.body.respostas) ? req.body.respostas : null;
  const questoesRecebidas = Array.isArray(req.body.questoes) ? req.body.questoes : null;

  if (!avaliacaoId || !alunoId) return erro(res, 'Informe avaliacao_id e aluno_id.', 400);
  if (notaNumerica !== null && (notaNumerica < 0 || notaNumerica > 10)) {
    return erro(res, 'A nota deve estar entre 0 e 10.', 400);
  }
  if (!Number.isInteger(faltas) || faltas < 0) return erro(res, 'Faltas deve ser um inteiro nao negativo.', 400);

  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();

    const [avaliacao] = await conexao.query('SELECT id FROM avaliacoes WHERE id = ?', [avaliacaoId]);
    if (!avaliacao[0]) {
      await conexao.rollback();
      return erro(res, 'Avaliacao nao encontrada.', 404);
    }
    const [aluno] = await conexao.query('SELECT id FROM alunos WHERE id = ? AND ativo = 1', [alunoId]);
    if (!aluno[0]) {
      await conexao.rollback();
      return erro(res, 'Aluno nao encontrado.', 404);
    }

    let detalhes = questoesRecebidas;
    if (respostas) {
      const [questoesDaAvaliacao] = await conexao.query(
        'SELECT id FROM questoes WHERE avaliacao_id = ? ORDER BY ordem, id',
        [avaliacaoId]
      );
      detalhes = questoesDaAvaliacao.map((questao, indice) => ({
        questao_id: questao.id,
        acertou: Boolean(respostas[indice]),
      }));
    }

    let percentualAcerto = numeroOuNulo(req.body.percentual_acerto ?? req.body.percentualAcerto);
    if (detalhes && detalhes.length) {
      const acertos = detalhes.filter((item) => Boolean(item.acertou)).length;
      percentualAcerto = Number(((acertos / detalhes.length) * 100).toFixed(2));
    }

    await conexao.query(
      `INSERT INTO desempenho_avaliacao
         (avaliacao_id, aluno_id, percentual_acerto, nota_numerica, mencao, faltas, status, observacao_geral)
       VALUES (?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         percentual_acerto = VALUES(percentual_acerto),
         nota_numerica = VALUES(nota_numerica),
         mencao = VALUES(mencao),
         faltas = VALUES(faltas),
         status = VALUES(status),
         observacao_geral = VALUES(observacao_geral)`,
      [avaliacaoId, alunoId, percentualAcerto, notaNumerica, mencao, faltas, status, observacaoGeral]
    );

    const [linhas] = await conexao.query(
      'SELECT id FROM desempenho_avaliacao WHERE avaliacao_id = ? AND aluno_id = ?',
      [avaliacaoId, alunoId]
    );
    const desempenhoId = linhas[0].id;

    if (detalhes) {
      await conexao.query('DELETE FROM desempenho_questao WHERE desempenho_avaliacao_id = ?', [desempenhoId]);
      for (const questao of detalhes) {
        const questaoId = questao.questao_id ?? questao.questaoId;
        if (!questaoId) continue;
        await conexao.query(
          `INSERT INTO desempenho_questao
             (desempenho_avaliacao_id, questao_id, acertou, pontuacao, comentario)
           VALUES (?,?,?,?,?)`,
          [
            desempenhoId,
            questaoId,
            questao.acertou ? 1 : 0,
            numeroOuNulo(questao.pontuacao),
            questao.comentario || null,
          ]
        );
      }
    }

    await conexao.commit();
    return ok(res, await buscarNormalizado(pool, desempenhoId), 201);
  } catch (e) {
    await conexao.rollback();
    throw e;
  } finally {
    conexao.release();
  }
});

const atualizar = assincrono(async (req, res) => {
  const atual = await buscarNormalizado(pool, req.params.id);
  if (!atual) return erro(res, 'Desempenho nao encontrado.', 404);
  req.body.avaliacao_id = atual.avaliacaoId;
  req.body.aluno_id = atual.alunoId;
  return salvar(req, res, () => {});
});

const remover = assincrono(async (req, res) => {
  const [resultado] = await pool.query('DELETE FROM desempenho_avaliacao WHERE id = ?', [req.params.id]);
  if (!resultado.affectedRows) return erro(res, 'Desempenho nao encontrado.', 404);
  return ok(res, { removido: true });
});

const historico = assincrono(async (req, res) => {
  const [linhas] = await pool.query(
    'SELECT * FROM vw_historico_desempenho WHERE aluno_id = ? ORDER BY data_aplicacao DESC',
    [req.params.alunoId]
  );
  return ok(res, linhas);
});

module.exports = { listar, obter, salvar, atualizar, remover, historico };
