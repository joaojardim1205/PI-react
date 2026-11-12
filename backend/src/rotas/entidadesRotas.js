const { Router } = require('express');
const { criarCrud, ESCOPO } = require('../util/crud');
const { autenticar, autorizar } = require('../middlewares/autenticacao');
const grupos = require('../controladores/gruposControlador');

// rotasExtras(rotas, podeAlterar) registra rotas alem do CRUD (antes das genericas).
function montarCrud(tabela, campos, opcoes = {}, rotasExtras = null) {
  const crud = criarCrud(tabela, campos, opcoes);
  const rotas = Router();
  const papeisAlteracao = opcoes.papeisAlteracao || ['ADMIN', 'COORDENADOR', 'PROFESSOR'];
  const podeAlterar = autorizar(...papeisAlteracao);
  rotas.use(autenticar);
  if (rotasExtras) rotasExtras(rotas, podeAlterar);
  rotas.get('/', crud.listar);
  rotas.get('/:id', crud.obter);
  rotas.post('/', podeAlterar, crud.criar);
  rotas.put('/:id', podeAlterar, crud.atualizar);
  rotas.delete('/:id', podeAlterar, crud.remover);
  return rotas;
}

module.exports = {
  instituicoes: montarCrud(
    'instituicoes',
    ['nome', 'cnpj', 'endereco', 'telefone', 'email', 'cor'],
    { ordenarPor: 'nome', camposObrigatorios: ['nome'], papeisAlteracao: ['ADMIN'] }
  ),

  disciplinas: montarCrud(
    'disciplinas',
    ['instituicao_id', 'nome', 'descricao'],
    { ordenarPor: 'nome', camposObrigatorios: ['instituicao_id', 'nome'] }
  ),

  turmas: montarCrud(
    'turmas',
    ['instituicao_id', 'disciplina_id', 'professor_id', 'nome', 'serie', 'ano_letivo', 'periodo', 'descricao', 'ativa'],
    {
      ordenarPor: 'nome',
      camposObrigatorios: ['instituicao_id', 'nome'],
      apenasAtivos: 'ativa',
      remocaoLogica: 'ativa',
      referencias: { disciplina_id: ESCOPO.disciplinas, professor_id: ESCOPO.usuarios },
    }
  ),

  grupos: montarCrud(
    'grupos',
    ['turma_id', 'nome', 'descricao'],
    { ordenarPor: 'nome', camposObrigatorios: ['turma_id', 'nome'], escopo: { campo: 'turma_id', sql: ESCOPO.turmas } },
    (rotas, podeAlterar) => rotas.put('/:id/alunos', podeAlterar, grupos.definirAlunos)
  ),

  tiposAvaliacao: montarCrud(
    'tipos_avaliacao',
    ['instituicao_id', 'nome', 'icone', 'cor', 'modo', 'descricao', 'removivel'],
    { ordenarPor: 'id', camposObrigatorios: ['instituicao_id', 'nome'] }
  ),

  mencoes: montarCrud(
    'mencoes',
    ['instituicao_id', 'codigo', 'nome', 'cor', 'nota_min', 'nota_max'],
    { ordenarPor: 'nota_min', camposObrigatorios: ['instituicao_id', 'codigo', 'nome'] }
  ),

  avaliacoes: montarCrud(
    'avaliacoes',
    ['turma_id', 'professor_id', 'disciplina_id', 'tipo_id', 'titulo', 'descricao', 'modo', 'data_aplicacao', 'trimestre', 'peso', 'publicada'],
    {
      ordenarPor: 'data_aplicacao',
      camposObrigatorios: ['turma_id', 'titulo'],
      escopo: { campo: 'turma_id', sql: ESCOPO.turmas },
      referencias: { professor_id: ESCOPO.usuarios, disciplina_id: ESCOPO.disciplinas, tipo_id: ESCOPO.tiposAvaliacao },
    }
  ),

  questoes: montarCrud(
    'questoes',
    ['avaliacao_id', 'enunciado', 'competencia', 'peso', 'ordem'],
    { ordenarPor: 'ordem', camposObrigatorios: ['avaliacao_id', 'enunciado'], escopo: { campo: 'avaliacao_id', sql: ESCOPO.avaliacoes } }
  ),

  feedbacks: montarCrud(
    'feedbacks',
    ['aluno_id', 'avaliacao_id', 'professor_id', 'texto', 'auto_gerado', 'categoria'],
    {
      ordenarPor: 'created_at DESC, id DESC', // mais recentes primeiro
      camposObrigatorios: ['aluno_id', 'texto'],
      escopo: { campo: 'aluno_id', sql: ESCOPO.alunos },
      referencias: { avaliacao_id: ESCOPO.avaliacoes, professor_id: ESCOPO.usuarios },
    }
  ),

  conteudos: montarCrud(
    'conteudos',
    ['turma_id', 'professor_id', 'titulo', 'descricao', 'link', 'data_aula'],
    {
      ordenarPor: 'data_aula',
      camposObrigatorios: ['turma_id', 'titulo'],
      escopo: { campo: 'turma_id', sql: ESCOPO.turmas },
      referencias: { professor_id: ESCOPO.usuarios },
    }
  ),
};
