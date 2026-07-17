const { Router } = require('express');
const { criarCrud } = require('../util/crud');
const extra = require('../controladores/alunosControlador');
const { autenticar } = require('../middlewares/autenticacao');

const crud = criarCrud('alunos', [
  'instituicao_id', 'turma_id', 'nome', 'email', 'matricula', 'data_nascimento',
  'responsavel_nome', 'responsavel_contato', 'observacoes', 'ativo',
], {
  ordenarPor: 'nome',
  camposObrigatorios: ['instituicao_id', 'nome', 'matricula'],
  apenasAtivos: 'ativo',
  remocaoLogica: 'ativo',
});

const rotas = Router();
rotas.use(autenticar);

rotas.get('/turma/:turmaId', extra.porTurma);
rotas.get('/:id/feedbacks', extra.feedbacks);
rotas.get('/:id/progresso', extra.progresso);

rotas.get('/', crud.listar);
rotas.get('/:id', crud.obter);
rotas.post('/', crud.criar);
rotas.put('/:id', crud.atualizar);
rotas.delete('/:id', crud.remover);

module.exports = rotas;
