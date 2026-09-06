const { Router } = require('express');
const { criarCrud } = require('../util/crud');
const { autenticar, autorizar } = require('../middlewares/autenticacao');

function montarCrud(tabela, campos, opcoes = {}) {
  const crud = criarCrud(tabela, campos, opcoes);
  const rotas = Router();
  const papeisAlteracao = opcoes.papeisAlteracao || ['ADMIN', 'COORDENADOR', 'PROFESSOR'];
  const podeAlterar = autorizar(...papeisAlteracao);
  rotas.use(autenticar);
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
    }
  ),

  grupos: montarCrud(
    'grupos',
    ['turma_id', 'nome', 'descricao'],
    { ordenarPor: 'nome', camposObrigatorios: ['turma_id', 'nome'] }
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
    { ordenarPor: 'data_aplicacao', camposObrigatorios: ['turma_id', 'titulo'] }
  ),

  questoes: montarCrud(
    'questoes',
    ['avaliacao_id', 'enunciado', 'competencia', 'peso', 'ordem'],
    { ordenarPor: 'ordem', camposObrigatorios: ['avaliacao_id', 'enunciado'] }
  ),

  feedbacks: montarCrud(
    'feedbacks',
    ['aluno_id', 'avaliacao_id', 'professor_id', 'texto', 'auto_gerado', 'categoria'],
    { ordenarPor: 'created_at', camposObrigatorios: ['aluno_id', 'texto'] }
  ),

  progresso: montarCrud(
    'progresso_aluno',
    ['aluno_id', 'periodo', 'desempenho_medio', 'total_avaliacoes', 'observacoes'],
    { ordenarPor: 'periodo', camposObrigatorios: ['aluno_id', 'periodo'] }
  ),

  relatorios: montarCrud(
    'relatorios',
    ['instituicao_id', 'turma_id', 'aluno_id', 'professor_id', 'tipo', 'titulo', 'conteudo', 'periodo_referencia'],
    { ordenarPor: 'created_at', camposObrigatorios: ['tipo', 'titulo'] }
  ),

  conteudos: montarCrud(
    'conteudos',
    ['turma_id', 'professor_id', 'titulo', 'descricao', 'link'],
    { ordenarPor: 'created_at', camposObrigatorios: ['turma_id', 'titulo'] }
  ),
};
