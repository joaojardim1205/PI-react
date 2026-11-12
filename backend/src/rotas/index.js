const { Router } = require('express');

const autenticacaoRotas = require('./autenticacaoRotas');
const usuariosRotas = require('./usuariosRotas');
const alunosRotas = require('./alunosRotas');
const desempenhosRotas = require('./desempenhosRotas');
const dadosIniciaisRotas = require('./dadosIniciaisRotas');
const frequenciasRotas = require('./frequenciasRotas');
const entidades = require('./entidadesRotas');

const api = Router();

api.get('/', (req, res) => {
  res.json({
    sucesso: true,
    dados: {
      nome: 'Easy Class API',
      versao: '1.0.0',
      recursos: [
        '/api/auth', '/api/usuarios', '/api/instituicoes', '/api/disciplinas',
        '/api/turmas', '/api/grupos', '/api/tipos-avaliacao', '/api/mencoes',
        '/api/alunos', '/api/avaliacoes', '/api/questoes', '/api/desempenhos',
        '/api/feedbacks', '/api/conteudos',
        '/api/frequencias', '/api/dados-iniciais',
      ],
    },
  });
});

api.use('/auth', autenticacaoRotas);
api.use('/usuarios', usuariosRotas);
api.use('/instituicoes', entidades.instituicoes);
api.use('/disciplinas', entidades.disciplinas);
api.use('/turmas', entidades.turmas);
api.use('/grupos', entidades.grupos);
api.use('/tipos-avaliacao', entidades.tiposAvaliacao);
api.use('/mencoes', entidades.mencoes);
api.use('/alunos', alunosRotas);
api.use('/avaliacoes', entidades.avaliacoes);
api.use('/questoes', entidades.questoes);
api.use('/desempenhos', desempenhosRotas);
api.use('/dados-iniciais', dadosIniciaisRotas);
api.use('/feedbacks', entidades.feedbacks);
api.use('/conteudos', entidades.conteudos);
api.use('/frequencias', frequenciasRotas);

module.exports = api;
