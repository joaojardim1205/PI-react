const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('../util/resposta');
const { SEGREDO } = require('../middlewares/autenticacao');

const EXPIRACAO = process.env.JWT_EXPIRACAO || '7d';

function montarPayload(u) {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    role: u.role,
    instituicaoId: u.instituicao_id,
  };
}

// Valida credenciais, atualiza ultimo_login e devolve o token JWT.
const login = assincrono(async (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) return erro(res, 'Informe email e senha.', 400);

  const [linhas] = await pool.query(
    'SELECT * FROM users WHERE email = ? AND ativo = 1 LIMIT 1',
    [email]
  );
  const usuario = linhas[0];
  if (!usuario) return erro(res, 'Credenciais invalidas.', 401);

  const confere = await bcrypt.compare(senha, usuario.senha_hash);
  if (!confere) return erro(res, 'Credenciais invalidas.', 401);

  await pool.query('UPDATE users SET ultimo_login = NOW() WHERE id = ?', [usuario.id]);

  const payload = montarPayload(usuario);
  const token = jwt.sign(payload, SEGREDO, { expiresIn: EXPIRACAO });

  return ok(res, { token, usuario: payload });
});

const eu = assincrono(async (req, res) => {
  const [linhas] = await pool.query(
    'SELECT id, nome, email, role, instituicao_id, foto_url, ultimo_login FROM users WHERE id = ?',
    [req.usuario.id]
  );
  if (!linhas[0]) return erro(res, 'Usuario nao encontrado.', 404);
  return ok(res, linhas[0]);
});

module.exports = { login, eu };
