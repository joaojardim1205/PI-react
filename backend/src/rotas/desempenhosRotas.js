const { Router } = require('express');
const ctrl = require('../controladores/desempenhoControlador');
const { autenticar } = require('../middlewares/autenticacao');

const rotas = Router();
rotas.use(autenticar);
rotas.get('/', ctrl.listar);
rotas.get('/:id', ctrl.obter);
rotas.post('/', ctrl.salvar); // cria ou atualiza (um resultado por aluno e avaliacao)
rotas.delete('/:id', ctrl.remover);

module.exports = rotas;
