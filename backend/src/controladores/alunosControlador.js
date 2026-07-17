const { pool } = require('../config/bancoDados');
const { assincrono, ok } = require('../util/resposta');

const porTurma = assincrono(async (req, res) => {
  const [linhas] = await pool.query(
    'SELECT * FROM vw_alunos_turma WHERE turma_id = ? ORDER BY aluno_nome',
    [req.params.turmaId]
  );
  return ok(res, linhas);
});

const feedbacks = assincrono(async (req, res) => {
  const [linhas] = await pool.query(
    'SELECT * FROM feedbacks WHERE aluno_id = ? ORDER BY created_at DESC',
    [req.params.id]
  );
  return ok(res, linhas);
});

const progresso = assincrono(async (req, res) => {
  const [linhas] = await pool.query(
    'SELECT * FROM progresso_aluno WHERE aluno_id = ? ORDER BY periodo DESC',
    [req.params.id]
  );
  return ok(res, linhas);
});

module.exports = { porTurma, feedbacks, progresso };
