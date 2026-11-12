const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('../util/resposta');
const { ESCOPO } = require('../util/crud');

// PUT /grupos/:id/alunos — define os integrantes do grupo (substitui a lista inteira).
// Corpo: { aluno_ids: [1, 2, 3] }. Os alunos precisam estar ativos na turma do grupo.
const definirAlunos = assincrono(async (req, res) => {
  if (!Array.isArray(req.body.aluno_ids)) return erro(res, 'Informe aluno_ids (lista de alunos).', 400);
  const alunoIds = [...new Set(req.body.aluno_ids.map(Number))];
  if (alunoIds.some((id) => !Number.isInteger(id) || id <= 0)) return erro(res, 'aluno_ids invalido.', 400);

  const ehAdmin = req.usuario.role === 'ADMIN';
  const [grupos] = await pool.query(
    `SELECT id, turma_id FROM grupos WHERE id = ?${ehAdmin ? '' : ` AND id IN (${ESCOPO.grupos})`}`,
    ehAdmin ? [req.params.id] : [req.params.id, req.usuario.instituicaoId]
  );
  const grupo = grupos[0];
  if (!grupo) return erro(res, 'Grupo nao encontrado.', 404);

  if (alunoIds.length) {
    const [validos] = await pool.query(
      'SELECT id FROM alunos WHERE turma_id = ? AND ativo = 1 AND id IN (?)',
      [grupo.turma_id, alunoIds]
    );
    if (validos.length !== alunoIds.length) return erro(res, 'Ha alunos que nao pertencem a turma deste grupo.', 400);
  }

  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    await conexao.query('DELETE FROM aluno_grupo WHERE grupo_id = ?', [grupo.id]);
    if (alunoIds.length) {
      await conexao.query(
        'INSERT INTO aluno_grupo (aluno_id, grupo_id) VALUES ?',
        [alunoIds.map((alunoId) => [alunoId, grupo.id])]
      );
    }
    await conexao.commit();
  } catch (e) {
    await conexao.rollback();
    throw e;
  } finally {
    conexao.release();
  }

  return ok(res, { grupo_id: grupo.id, aluno_ids: alunoIds });
});

module.exports = { definirAlunos };
