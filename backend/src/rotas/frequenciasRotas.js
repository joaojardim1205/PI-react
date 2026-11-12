const { Router } = require('express');
const ctrl = require('../controladores/frequenciasControlador');
const { autenticar } = require('../middlewares/autenticacao');

const rotas = Router();
rotas.use(autenticar);

rotas.get('/', ctrl.listar);
rotas.put('/chamada', ctrl.salvarChamada);

module.exports = rotas;
