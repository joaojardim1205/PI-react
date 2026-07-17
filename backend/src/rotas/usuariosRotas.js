const { Router } = require('express');
const ctrl = require('../controladores/usuariosControlador');
const { autenticar, autorizar } = require('../middlewares/autenticacao');

const rotas = Router();
rotas.use(autenticar);

rotas.get('/', ctrl.listar);
rotas.get('/:id', ctrl.obter);
rotas.post('/', autorizar('ADMIN', 'COORDENADOR'), ctrl.criar);
rotas.put('/:id', autorizar('ADMIN', 'COORDENADOR'), ctrl.atualizar);
rotas.delete('/:id', autorizar('ADMIN', 'COORDENADOR'), ctrl.remover);

module.exports = rotas;
