const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('../util/resposta');
const { ESCOPO } = require('../util/crud');

const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;

async function turmaPermitida(req, turmaId) {
  const ehAdmin = req.usuario.role === 'ADMIN';
  const [linhas] = await pool.query(
    `SELECT id FROM turmas WHERE id = ?${ehAdmin ? '' : ` AND id IN (${ESCOPO.turmas})`}`,
    ehAdmin ? [turmaId] : [turmaId, req.usuario.instituicaoId]
  );
  return linhas.length > 0;
}

// GET /frequencias?turma_id=&data= — lista a chamada de uma turma (opcionalmente de um dia).
const listar = assincrono(async (req, res) => {
  const turmaId = req.query.turma_id;
  if (!turmaId) return erro(res, 'Informe turma_id.', 400);
  if (!(await turmaPermitida(req, turmaId))) return erro(res, 'Turma nao encontrada.', 404);

  const filtros = ['turma_id = ?'];
  const valores = [turmaId];
  if (req.query.data) { filtros.push('data = ?'); valores.push(req.query.data); }
  const [linhas] = await pool.query(
    `SELECT * FROM frequencias WHERE ${filtros.join(' AND ')} ORDER BY data DESC, aluno_id`,
    valores
  );
  return ok(res, linhas);
});

// PUT /frequencias/chamada — grava a chamada inteira de um dia (substitui o que havia).
// Corpo: { turma_id, data: 'AAAA-MM-DD', registros: [{ aluno_id, presente, justificativa }] }
const salvarChamada = assincrono(async (req, res) => {
  const turmaId = req.body.turma_id;
  const data = String(req.body.data || '');
  const registros = Array.isArray(req.body.registros) ? req.body.registros : null;

  if (!turmaId || !registros) return erro(res, 'Informe turma_id e registros.', 400);
  if (!DATA_VALIDA.test(data)) return erro(res, 'Data invalida (use AAAA-MM-DD).', 400);
  if (!(await turmaPermitida(req, turmaId))) return erro(res, 'Turma nao encontrada.', 404);

  const [alunosDaTurma] = await pool.query('SELECT id FROM alunos WHERE turma_id = ? AND ativo = 1', [turmaId]);
  const idsValidos = new Set(alunosDaTurma.map((a) => Number(a.id)));
  const validos = registros.filter((r) => idsValidos.has(Number(r.aluno_id)));
  if (validos.length !== registros.length) return erro(res, 'Ha alunos que nao pertencem a esta turma.', 400);

  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    await conexao.query('DELETE FROM frequencias WHERE turma_id = ? AND data = ?', [turmaId, data]);
    if (validos.length) {
      await conexao.query(
        'INSERT INTO frequencias (turma_id, aluno_id, data, presente, justificativa) VALUES ?',
        [validos.map((r) => [turmaId, r.aluno_id, data, r.presente ? 1 : 0, r.justificativa || null])]
      );
    }
    await conexao.commit();
  } catch (e) {
    await conexao.rollback();
    throw e;
  } finally {
    conexao.release();
  }

  const [linhas] = await pool.query(
    'SELECT * FROM frequencias WHERE turma_id = ? AND data = ? ORDER BY aluno_id',
    [turmaId, data]
  );
  return ok(res, linhas);
});

module.exports = { listar, salvarChamada };
