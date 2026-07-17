const { Router } = require('express');
const ctrl = require('../controladores/dadosIniciaisControlador');
const { autenticar } = require('../middlewares/autenticacao');

const rotas = Router();
rotas.get('/', autenticar, ctrl.carregar);

module.exports = rotas;
