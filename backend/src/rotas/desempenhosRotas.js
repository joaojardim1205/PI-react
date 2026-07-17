const { Router } = require('express');
const ctrl = require('../controladores/desempenhoControlador');
const { autenticar } = require('../middlewares/autenticacao');

const rotas = Router();
rotas.use(autenticar);

rotas.get('/historico/:alunoId', ctrl.historico);
rotas.get('/', ctrl.listar);
rotas.get('/:id', ctrl.obter);
rotas.post('/', ctrl.salvar);
rotas.put('/:id', ctrl.atualizar);
rotas.delete('/:id', ctrl.remover);

module.exports = rotas;
