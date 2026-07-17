const bcrypt = require('bcryptjs');
const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('../util/resposta');

const CAMPOS_PUBLICOS =
  'id, instituicao_id, nome, email, role, disciplina, foto_url, ativo, ultimo_login, created_at, updated_at';
const PAPEIS = new Set(['ADMIN', 'COORDENADOR', 'PROFESSOR']);

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function usuarioPublico(item) {
  if (!item) return item;
  return {
    ...item,
    usuario: item.email,
    instituicaoId: item.instituicao_id,
    instituicoes: [item.instituicao_id],
    ativo: Boolean(item.ativo),
  };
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
  return ok(res, linhas.map(usuarioPublico));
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
  return ok(res, usuarioPublico(linhas[0]));
});

const criar = assincrono(async (req, res) => {
  const nome = String(req.body.nome || '').trim();
  const email = String(req.body.email || req.body.usuario || '').trim().toLowerCase();
  const senha = String(req.body.senha || '123456');
  const role = String(req.body.role || 'PROFESSOR').toUpperCase();
  const disciplina = req.body.disciplina ? String(req.body.disciplina).trim() : null;
  const fotoUrl = req.body.foto_url || req.body.fotoUrl || null;
  const instituicaoId = req.body.instituicao_id || req.body.instituicaoId || req.usuario.instituicaoId;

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
  const [resultado] = await pool.query(
    `INSERT INTO users (instituicao_id, nome, email, senha_hash, role, disciplina, foto_url)
     VALUES (?,?,?,?,?,?,?)`,
    [instituicaoId, nome, email, senhaHash, role, disciplina, fotoUrl]
  );
  const [linhas] = await pool.query(`SELECT ${CAMPOS_PUBLICOS} FROM users WHERE id = ?`, [resultado.insertId]);
  return ok(res, usuarioPublico(linhas[0]), 201);
});

const atualizar = assincrono(async (req, res) => {
  const [existentes] = await pool.query('SELECT id, instituicao_id, role FROM users WHERE id = ?', [req.params.id]);
  if (!existentes[0]) return erro(res, 'Usuario nao encontrado.', 404);
  if (req.usuario.role !== 'ADMIN' && Number(existentes[0].instituicao_id) !== Number(req.usuario.instituicaoId)) {
    return erro(res, 'Acesso negado.', 403);
  }

  const dados = {};
  if (req.body.nome !== undefined) dados.nome = String(req.body.nome).trim();
  if (req.body.email !== undefined || req.body.usuario !== undefined) {
    const email = String(req.body.email || req.body.usuario).trim().toLowerCase();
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
  if (req.body.foto_url !== undefined || req.body.fotoUrl !== undefined) dados.foto_url = req.body.foto_url || req.body.fotoUrl || null;
  if (req.body.ativo !== undefined) dados.ativo = req.body.ativo ? 1 : 0;
  if (req.body.instituicao_id !== undefined || req.body.instituicaoId !== undefined) {
    const instituicaoId = req.body.instituicao_id || req.body.instituicaoId;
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

  if (!Object.keys(dados).length) return erro(res, 'Nenhum campo valido informado.', 400);
  const atribuicoes = Object.keys(dados).map((campo) => `${campo} = ?`).join(', ');
  await pool.query(`UPDATE users SET ${atribuicoes} WHERE id = ?`, [...Object.values(dados), req.params.id]);
  const [linhas] = await pool.query(`SELECT ${CAMPOS_PUBLICOS} FROM users WHERE id = ?`, [req.params.id]);
  return ok(res, usuarioPublico(linhas[0]));
});

const remover = assincrono(async (req, res) => {
  const filtros = ['id = ?'];
  const valores = [req.params.id];
  if (req.usuario.role !== 'ADMIN') {
    filtros.push('instituicao_id = ?');
    valores.push(req.usuario.instituicaoId);
  }
  const [resultado] = await pool.query(
    `UPDATE users SET ativo = 0 WHERE ${filtros.join(' AND ')}`,
    valores
  );
  if (!resultado.affectedRows) return erro(res, 'Usuario nao encontrado.', 404);
  return ok(res, { desativado: true });
});

module.exports = { listar, obter, criar, atualizar, remover };
