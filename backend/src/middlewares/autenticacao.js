const jwt = require('jsonwebtoken');
const { erro } = require('../util/resposta');

const SEGREDO = process.env.JWT_SEGREDO || 'segredo-dev';

// Exige um token JWT valido em Authorization: Bearer <token>.
function autenticar(req, res, proximo) {
  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return erro(res, 'Token de autenticacao ausente.', 401);
  }

  try {
    const conteudo = jwt.verify(token, SEGREDO);
    req.usuario = conteudo;
    return proximo();
  } catch (e) {
    return erro(res, 'Token invalido ou expirado.', 401);
  }
}

// Restringe o acesso aos papeis informados (ADMIN/COORDENADOR/PROFESSOR).
function autorizar(...papeis) {
  return (req, res, proximo) => {
    if (!req.usuario) return erro(res, 'Nao autenticado.', 401);
    if (papeis.length && !papeis.includes(req.usuario.role)) {
      return erro(res, 'Acesso negado para o seu perfil.', 403);
    }
    return proximo();
  };
}

module.exports = { autenticar, autorizar, SEGREDO };
