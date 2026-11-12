const { Router } = require('express');
const { criarCrud, ESCOPO } = require('../util/crud');
const { autenticar } = require('../middlewares/autenticacao');

// Alunos sao removidos logicamente (ativo = 0); recadastrar a mesma matricula reativa o aluno.
const crud = criarCrud('alunos', [
  'instituicao_id', 'turma_id', 'nome', 'email', 'matricula', 'data_nascimento',
  'responsavel_nome', 'responsavel_contato', 'observacoes', 'ativo',
], {
  ordenarPor: 'nome',
  camposObrigatorios: ['instituicao_id', 'nome', 'matricula'],
  apenasAtivos: 'ativo',
  remocaoLogica: 'ativo',
  reativarPor: ['instituicao_id', 'matricula'],
  referencias: { turma_id: ESCOPO.turmas },
});

const rotas = Router();
rotas.use(autenticar);
rotas.get('/', crud.listar);
rotas.get('/:id', crud.obter);
rotas.post('/', crud.criar);
rotas.put('/:id', crud.atualizar);
rotas.delete('/:id', crud.remover);

module.exports = rotas;
