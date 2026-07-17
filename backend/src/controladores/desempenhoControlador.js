const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('../util/resposta');

function numeroOuNulo(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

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

async function buscarNormalizado(conexao, id) {
  const [linhas] = await conexao.query('SELECT * FROM desempenho_avaliacao WHERE id = ?', [id]);
  if (!linhas[0]) return null;
  const [questoes] = await conexao.query(
    `SELECT dq.acertou
       FROM questoes q
       LEFT JOIN desempenho_questao dq
         ON dq.questao_id = q.id AND dq.desempenho_avaliacao_id = ?
      WHERE q.avaliacao_id = ?
      ORDER BY q.ordem, q.id`,
    [id, linhas[0].avaliacao_id]
  );
  return normalizarCabecalho(linhas[0], questoes.map((item) => Boolean(item.acertou)));
}

const listar = assincrono(async (req, res) => {
  const filtros = [];
  const valores = [];
  if (req.query.avaliacao_id) { filtros.push('avaliacao_id = ?'); valores.push(req.query.avaliacao_id); }
  if (req.query.aluno_id) { filtros.push('aluno_id = ?'); valores.push(req.query.aluno_id); }
  const onde = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';
  const [linhas] = await pool.query(
    `SELECT * FROM desempenho_avaliacao ${onde} ORDER BY id`,
    valores
  );
  const resultados = [];
  for (const linha of linhas) resultados.push(await buscarNormalizado(pool, linha.id));
  return ok(res, resultados);
});

const obter = assincrono(async (req, res) => {
  const resultado = await buscarNormalizado(pool, req.params.id);
  if (!resultado) return erro(res, 'Desempenho nao encontrado.', 404);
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
