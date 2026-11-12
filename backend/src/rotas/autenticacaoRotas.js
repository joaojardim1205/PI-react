const { Router } = require('express');
const ctrl = require('../controladores/autenticacaoControlador');
const { autenticar } = require('../middlewares/autenticacao');

const rotas = Router();
rotas.post('/login', ctrl.login);
rotas.get('/eu', autenticar, ctrl.eu);
rotas.put('/senha', autenticar, ctrl.alterarSenha);

module.exports = rotas;
