const bcrypt = require('bcryptjs');
const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('../util/resposta');

const CAMPOS_PUBLICOS =
  'id, instituicao_id, nome, email, role, disciplina, foto_url, ativo, ultimo_login, created_at, updated_at';
const PAPEIS = new Set(['ADMIN', 'COORDENADOR', 'PROFESSOR']);

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

// Coordenador so gerencia professores da propria escola; ADMIN gerencia todos.
function motivoSemPermissao(req, alvo) {
  if (req.usuario.role === 'ADMIN') return null;
  if (Number(alvo.instituicao_id) !== Number(req.usuario.instituicaoId)) return 'Acesso negado.';
  if (alvo.role !== 'PROFESSOR') return 'Coordenadores so podem alterar professores.';
  return null;
}

const listar = assincrono(async (req, res) => {
  const filtros = [];
  const valores = [];
  if (req.query.role) { filtros.push('role = ?'); valores.push(req.query.role); }
  if (req.query.instituicao_id) { filtros.push('instituicao_id = ?'); valores.push(req.query.instituicao_id); }
  if (req.query.ativo !== undefined) { filtros.push('ativo = ?'); valores.push(req.query.ativo); }
  if (req.usuario.role !== 'ADMIN') {
    filtros.push('instituicao_id = ?');
    valores.push(req.usuario.instituicaoId);
  }
  const onde = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';
  const [linhas] = await pool.query(
    `SELECT ${CAMPOS_PUBLICOS} FROM users ${onde} ORDER BY nome`,
    valores
  );
  return ok(res, linhas);
});

const obter = assincrono(async (req, res) => {
  const filtros = ['id = ?'];
  const valores = [req.params.id];
  if (req.usuario.role !== 'ADMIN') {
    filtros.push('instituicao_id = ?');
    valores.push(req.usuario.instituicaoId);
  }
  const [linhas] = await pool.query(
    `SELECT ${CAMPOS_PUBLICOS} FROM users WHERE ${filtros.join(' AND ')}`,
    valores
  );
  if (!linhas[0]) return erro(res, 'Usuario nao encontrado.', 404);
  return ok(res, linhas[0]);
});

const criar = assincrono(async (req, res) => {
  const nome = String(req.body.nome || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '123456');
  const role = String(req.body.role || 'PROFESSOR').toUpperCase();
  const disciplina = req.body.disciplina ? String(req.body.disciplina).trim() : null;
  const fotoUrl = req.body.foto_url || null;
  const instituicaoId = req.body.instituicao_id || req.usuario.instituicaoId;

  if (!nome || !email || !senha || !role) return erro(res, 'Informe nome, email, senha e role.', 400);
  if (!emailValido(email)) return erro(res, 'Informe um email valido.', 400);
  if (senha.length < 6) return erro(res, 'A senha deve ter pelo menos 6 caracteres.', 400);
  if (!PAPEIS.has(role)) return erro(res, 'Perfil de usuario invalido.', 400);
  if (!instituicaoId) return erro(res, 'instituicao_id e obrigatorio.', 400);
  if (req.usuario.role === 'COORDENADOR' && role !== 'PROFESSOR') {
    return erro(res, 'Coordenadores so podem cadastrar professores.', 403);
  }
  if (req.usuario.role !== 'ADMIN' && Number(instituicaoId) !== Number(req.usuario.instituicaoId)) {
    return erro(res, 'Nao e permitido cadastrar usuario em outra instituicao.', 403);
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  // Usuarios removidos so ficam inativos; recadastrar o mesmo e-mail reativa a conta.
  const [existentes] = await pool.query('SELECT id, instituicao_id, role, ativo FROM users WHERE email = ?', [email]);
  const existente = existentes[0];
  if (existente && (existente.ativo || motivoSemPermissao(req, existente))) {
    return erro(res, 'Ja existe um usuario com este e-mail.', 409);
  }

  let id;
  if (existente) {
    await pool.query(
      `UPDATE users SET instituicao_id = ?, nome = ?, senha_hash = ?, role = ?, disciplina = ?, foto_url = ?, ativo = 1
        WHERE id = ?`,
      [instituicaoId, nome, senhaHash, role, disciplina, fotoUrl, existente.id]
    );
    id = existente.id;
  } else {
    const [resultado] = await pool.query(
      `INSERT INTO users (instituicao_id, nome, email, senha_hash, role, disciplina, foto_url)
       VALUES (?,?,?,?,?,?,?)`,
      [instituicaoId, nome, email, senhaHash, role, disciplina, fotoUrl]
    );
    id = resultado.insertId;
  }
  const [linhas] = await pool.query(`SELECT ${CAMPOS_PUBLICOS} FROM users WHERE id = ?`, [id]);
  return ok(res, linhas[0], 201);
});

const atualizar = assincrono(async (req, res) => {
  const [existentes] = await pool.query('SELECT id, instituicao_id, role FROM users WHERE id = ?', [req.params.id]);
  if (!existentes[0]) return erro(res, 'Usuario nao encontrado.', 404);
  const motivo = motivoSemPermissao(req, existentes[0]);
  if (motivo) return erro(res, motivo, 403);
  const ehOProprio = Number(req.params.id) === Number(req.usuario.id);

  const dados = {};
  if (req.body.nome !== undefined) dados.nome = String(req.body.nome).trim();
  if (req.body.email !== undefined) {
    const email = String(req.body.email).trim().toLowerCase();
    if (!emailValido(email)) return erro(res, 'Informe um email valido.', 400);
    dados.email = email;
  }
  if (req.body.role !== undefined) {
    const role = String(req.body.role).toUpperCase();
    if (!PAPEIS.has(role)) return erro(res, 'Perfil de usuario invalido.', 400);
    if (req.usuario.role === 'COORDENADOR' && role !== 'PROFESSOR') return erro(res, 'Perfil nao permitido.', 403);
    dados.role = role;
  }
  if (req.body.disciplina !== undefined) dados.disciplina = req.body.disciplina || null;
  if (req.body.foto_url !== undefined) dados.foto_url = req.body.foto_url || null;
  if (req.body.ativo !== undefined) dados.ativo = req.body.ativo ? 1 : 0;
  if (req.body.instituicao_id !== undefined) {
    const instituicaoId = req.body.instituicao_id;
    if (req.usuario.role !== 'ADMIN' && Number(instituicaoId) !== Number(req.usuario.instituicaoId)) {
      return erro(res, 'Nao e permitido mover usuario para outra instituicao.', 403);
    }
    dados.instituicao_id = instituicaoId;
  }
  if (req.body.senha) {
    const senha = String(req.body.senha);
    if (senha.length < 6) return erro(res, 'A senha deve ter pelo menos 6 caracteres.', 400);
    dados.senha_hash = await bcrypt.hash(senha, 10);
  }

  if (ehOProprio && (dados.ativo === 0 || (dados.role && dados.role !== existentes[0].role))) {
    return erro(res, 'Voce nao pode desativar nem trocar o proprio perfil.', 400);
  }

  if (!Object.keys(dados).length) return erro(res, 'Nenhum campo valido informado.', 400);
  const atribuicoes = Object.keys(dados).map((campo) => `${campo} = ?`).join(', ');
  await pool.query(`UPDATE users SET ${atribuicoes} WHERE id = ?`, [...Object.values(dados), req.params.id]);
  const [linhas] = await pool.query(`SELECT ${CAMPOS_PUBLICOS} FROM users WHERE id = ?`, [req.params.id]);
  return ok(res, linhas[0]);
});

const remover = assincrono(async (req, res) => {
  const [existentes] = await pool.query('SELECT id, instituicao_id, role FROM users WHERE id = ? AND ativo = 1', [req.params.id]);
  if (!existentes[0]) return erro(res, 'Usuario nao encontrado.', 404);
  const motivo = motivoSemPermissao(req, existentes[0]);
  if (motivo) return erro(res, motivo, 403);
  if (Number(req.params.id) === Number(req.usuario.id)) return erro(res, 'Voce nao pode desativar a propria conta.', 400);

  await pool.query('UPDATE users SET ativo = 0 WHERE id = ?', [req.params.id]);
  return ok(res, { desativado: true });
});

module.exports = { listar, obter, criar, atualizar, remover };
