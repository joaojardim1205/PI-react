// Testes de ponta a ponta da API: recria um banco SEPARADO (DB_NOME_TESTE, padrao
// "easy_class_teste"), sobe o app numa porta livre e percorre os fluxos de cada perfil,
// incluindo o isolamento entre escolas. Uso: npm test (precisa do MySQL rodando).
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
require('dotenv').config();

const bancoPrincipal = process.env.DB_NOME || 'easy_class';
const bancoTeste = process.env.DB_NOME_TESTE || 'easy_class_teste';
if (bancoTeste === bancoPrincipal) {
  console.error(`DB_NOME_TESTE (${bancoTeste}) nao pode ser o banco principal: os testes apagam as tabelas.`);
  process.exit(1);
}
process.env.DB_NOME = bancoTeste;
process.env.JWT_SEGREDO = process.env.JWT_SEGREDO || 'segredo-de-teste';
process.env.NODE_ENV = 'test';

const { configurarBanco } = require('../src/util/configurarBanco');
const { pool } = require('../src/config/bancoDados');
const app = require('../src/servidor');

console.log(`Recriando o banco de teste "${bancoTeste}"...`);
await configurarBanco();
const servidor = app.listen(0);
const BASE = `http://127.0.0.1:${servidor.address().port}/api`;

let falhas = 0;
function ok(condicao, mensagem, detalhe) {
  if (condicao) { console.log(`  ok    ${mensagem}`); return; }
  falhas += 1;
  console.log(`  FALHA ${mensagem}${detalhe !== undefined ? ` -> ${JSON.stringify(detalhe).slice(0, 300)}` : ''}`);
}

async function req(token, metodo, caminho, corpo) {
  const resposta = await fetch(BASE + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
    signal: AbortSignal.timeout(5000), // requisicao "pendurada" vira falha, nao trava o teste
  });
  let json = null;
  try { json = await resposta.json(); } catch { /* corpo vazio */ }
  return { status: resposta.status, json, dados: json?.dados };
}

async function login(email, senha = '123456') {
  const r = await req(null, 'POST', '/auth/login', { email, senha });
  if (r.status !== 200) throw new Error(`login ${email}: ${JSON.stringify(r.json)}`);
  return r.dados.token;
}

try {
  const admin = await login('admin@easyclass.com');
  const coord = await login('coordenacao@easyclass.com');
  const prof = await login('professor@easyclass.com');
  const coord2 = await login('coordenacao@valeverde.easyclass.com');
  const prof2 = await login('juliana.alves@valeverde.easyclass.com');

  console.log('\nAutenticacao');
  ok((await req(null, 'POST', '/auth/login', { email: 'admin@easyclass.com', senha: 'errada' })).status === 401, 'senha errada -> 401');
  ok((await req(null, 'POST', '/auth/login', { email: 'admin@easyclass.com', senha: 123456 })).status === 200, 'senha enviada como numero funciona');
  ok((await req(null, 'GET', '/turmas')).status === 401, 'sem token -> 401');
  ok((await req('token-falso', 'GET', '/turmas')).status === 401, 'token invalido -> 401');

  console.log('\nLeitura de todas as rotas');
  const rotas = ['/auth/eu', '/usuarios', '/instituicoes', '/disciplinas', '/turmas', '/grupos', '/tipos-avaliacao', '/mencoes',
    '/alunos', '/avaliacoes', '/questoes', '/desempenhos', '/feedbacks', '/conteudos', '/dados-iniciais'];
  for (const [nome, token] of [['admin', admin], ['coord', coord], ['prof', prof], ['coord2', coord2]]) {
    const quebradas = [];
    for (const rota of rotas) {
      const r = await req(token, 'GET', rota);
      if (r.status !== 200 || !r.json?.sucesso) quebradas.push(`${rota} (${r.status})`);
    }
    ok(!quebradas.length, `${nome}: GET em ${rotas.length} rotas`, quebradas);
  }

  const d1 = (await req(coord, 'GET', '/dados-iniciais')).dados;
  const d2 = (await req(coord2, 'GET', '/dados-iniciais')).dados;
  ok(d1.turmas.every((t) => t.instituicao_id === 1) && d1.alunos.every((a) => a.instituicao_id === 1), 'dados-iniciais da escola 1 so tem a escola 1');
  ok(d2.turmas.every((t) => t.instituicao_id === 2), 'dados-iniciais da escola 2 so tem a escola 2');
  ok(d1.grupos.length === 3 && d2.grupos.length === 0, 'grupos de exemplo carregados por escola', d1.grupos);
  ok(d1.coordenadores.length === 0 && (await req(admin, 'GET', '/dados-iniciais')).dados.coordenadores.length >= 2, 'so o admin recebe coordenadores');

  const turma1 = d1.turmas.find((t) => t.id === 1);
  const alunosTurma1 = d1.alunos.filter((a) => a.turma_id === turma1.id);
  const aluno1 = alunosTurma1[0];

  console.log('\nProfessor');
  // Corpo igual ao que o app envia (ContextoDados.adicionarAvaliacao).
  const av = await req(prof, 'POST', '/avaliacoes', {
    turma_id: turma1.id, professor_id: 3, disciplina_id: turma1.disciplina_id, tipo_id: 1, titulo: 'Prova teste',
    descricao: null, modo: 'quantitativo', data_aplicacao: '2026-11-10', trimestre: 2, peso: 2, publicada: 0,
  });
  ok(av.status === 201, 'cria avaliacao', av.json);
  const avId = av.dados?.id;
  ok((await req(prof, 'POST', '/avaliacoes', { turma_id: turma1.id, titulo: 'x', modo: 'invalido' })).status === 400, 'modo invalido -> 400 (nao 500)');
  const q1 = await req(prof, 'POST', '/questoes', { avaliacao_id: avId, enunciado: 'Q1', competencia: null, peso: 1, ordem: 1 });
  const q2 = await req(prof, 'POST', '/questoes', { avaliacao_id: avId, enunciado: 'Q2', competencia: null, peso: 1, ordem: 2 });
  ok(q1.status === 201 && q2.status === 201, 'cria questoes', q1.json);
  ok((await req(prof, 'PUT', `/questoes/${q2.dados.id}`, { enunciado: 'Q2 editada', competencia: null, peso: 1, ordem: 2 })).status === 200, 'edita questao');

  // Corpo igual ao que o app envia (ContextoDados.salvarResultado).
  const des = await req(prof, 'POST', '/desempenhos', {
    avaliacao_id: avId, aluno_id: aluno1.id, nota_numerica: null, mencao: null, faltas: 0, observacao_geral: 'ok', respostas: [true, false],
  });
  ok(des.status === 201 && Number(des.dados.percentual_acerto) === 50 && des.dados.respostas.join() === 'true,false', 'lanca nota por questoes', des.json);
  const desUp = await req(prof, 'POST', '/desempenhos', { avaliacao_id: avId, aluno_id: aluno1.id, respostas: [true, true], nota_numerica: 9 });
  ok(desUp.status < 300 && desUp.dados.id === des.dados.id && Number(desUp.dados.nota_numerica) === 9, 'atualiza desempenho (mesmo registro)', desUp.json);
  ok((await req(prof, 'POST', '/desempenhos', { avaliacao_id: avId, aluno_id: aluno1.id, nota_numerica: 11 })).status === 400, 'nota fora de 0-10 -> 400');
  ok((await req(prof, 'POST', '/desempenhos', { avaliacao_id: avId, aluno_id: aluno1.id, status: 'XYZ' })).status === 400, 'status invalido -> 400 (sem travar a requisicao)');
  ok((await req(prof, 'GET', `/desempenhos?aluno_id=${aluno1.id}`)).dados.length >= 1, 'notas do aluno');

  const chamada = await req(prof, 'PUT', '/frequencias/chamada', {
    turma_id: turma1.id, data: '2026-11-10',
    registros: alunosTurma1.map((a, i) => ({ aluno_id: a.id, presente: i !== 0, justificativa: i === 0 ? 'atestado' : null })),
  });
  ok(chamada.status === 200 && chamada.dados.length === alunosTurma1.length, 'salva chamada do dia', chamada.json);
  ok((await req(prof, 'GET', `/frequencias?turma_id=${turma1.id}&data=2026-11-10`)).dados.filter((f) => !f.presente).length === 1, 'le a chamada gravada');
  ok((await req(prof, 'PUT', '/frequencias/chamada', { turma_id: turma1.id, data: '10/11/2026', registros: [] })).status === 400, 'data em formato errado -> 400');
  ok((await req(prof, 'PUT', '/frequencias/chamada', { turma_id: turma1.id, data: '2026-11-10', registros: [{ aluno_id: 14, presente: true }] })).status === 400, 'chamada recusa aluno de outra turma');

  const ct = await req(prof, 'POST', '/conteudos', { turma_id: turma1.id, professor_id: 3, titulo: 'Aula 1', descricao: null, link: null, data_aula: '2026-11-10' });
  ok(ct.status === 201, 'registra aula no diario', ct.json);
  ok((await req(prof, 'PUT', `/conteudos/${ct.dados.id}`, { titulo: 'Aula 1b', descricao: null, link: null, data_aula: '2026-11-11' })).status === 200, 'edita aula');
  ok((await req(prof, 'DELETE', `/conteudos/${ct.dados.id}`)).status === 200, 'exclui aula');
  const fb = await req(prof, 'POST', '/feedbacks', { aluno_id: aluno1.id, professor_id: 3, texto: 'Muito bem', categoria: 'elogio' });
  ok(fb.status === 201, 'registra feedback', fb.json);
  ok((await req(prof, 'GET', `/feedbacks?aluno_id=${aluno1.id}`)).dados.length >= 1, 'lista feedbacks do aluno');
  ok((await req(prof, 'DELETE', `/feedbacks/${fb.dados.id}`)).status === 200, 'exclui feedback');
  ok((await req(prof, 'GET', `/alunos?turma_id=${turma1.id}`)).dados.length === alunosTurma1.length, 'alunos por turma');
  ok((await req(prof, 'PUT', '/auth/senha', { senha_atual: '123456', nova_senha: '123456' })).status === 200, 'troca a propria senha');
  ok((await req(prof, 'PUT', '/auth/senha', { senha_atual: 'x', nova_senha: '1234567' })).status === 400, 'senha atual errada -> 400');
  ok((await req(prof, 'PUT', '/auth/senha', { senha_atual: '123456', nova_senha: '123' })).status === 400, 'nova senha curta -> 400');

  console.log('\nGrupos de trabalho');
  const grupo = await req(prof, 'POST', '/grupos', { turma_id: turma1.id, nome: 'Grupo Teste', descricao: null });
  ok(grupo.status === 201, 'cria grupo', grupo.json);
  const integrantes = await req(prof, 'PUT', `/grupos/${grupo.dados.id}/alunos`, { aluno_ids: [alunosTurma1[0].id, alunosTurma1[1].id] });
  ok(integrantes.status === 200 && integrantes.dados.aluno_ids.length === 2, 'define integrantes', integrantes.json);
  ok((await req(prof, 'PUT', `/grupos/${grupo.dados.id}/alunos`, { aluno_ids: [14] })).status === 400, 'recusa aluno de outra turma no grupo');
  ok((await req(prof, 'PUT', `/grupos/${grupo.dados.id}/alunos`, { aluno_ids: 'x' })).status === 400, 'aluno_ids invalido -> 400');
  const recarregado = (await req(prof, 'GET', '/dados-iniciais')).dados.grupos.find((g) => g.id === grupo.dados.id);
  ok(recarregado?.aluno_ids.length === 2, 'integrantes aparecem em dados-iniciais', recarregado);
  ok((await req(prof, 'PUT', `/grupos/${grupo.dados.id}`, { nome: 'Grupo Teste 2', descricao: 'x' })).status === 200, 'renomeia grupo');
  ok((await req(prof2, 'PUT', `/grupos/${grupo.dados.id}/alunos`, { aluno_ids: [] })).status === 404, 'outra escola nao mexe no grupo');
  ok((await req(prof, 'DELETE', `/grupos/${grupo.dados.id}`)).status === 200, 'exclui grupo');

  console.log('\nCoordenacao');
  const disc = await req(coord, 'POST', '/disciplinas', { instituicao_id: 1, nome: 'Robotica', descricao: null });
  ok(disc.status === 201, 'cria disciplina', disc.json);
  ok((await req(coord, 'POST', '/disciplinas', { instituicao_id: 1, nome: 'Robotica' })).status === 409, 'disciplina repetida -> 409');
  // Formulario sem professor/disciplina escolhidos manda '' — deve virar NULL.
  const novaTurma = await req(coord, 'POST', '/turmas', {
    nome: '9C', serie: '9o ano', instituicao_id: 1, disciplina_id: '', professor_id: '', ano_letivo: 2026, periodo: 'Manhã', descricao: null,
  });
  ok(novaTurma.status === 201 && novaTurma.dados.professor_id === null, 'cria turma com chaves vazias', novaTurma.json);
  const turmaId = novaTurma.dados.id;
  ok((await req(coord, 'PUT', `/turmas/${turmaId}`, { professor_id: 4, disciplina_id: disc.dados.id })).status === 200, 'vincula professor e disciplina a turma');
  const novoAluno = await req(coord, 'POST', '/alunos', {
    nome: 'Aluno Novo', email: null, matricula: 'T-999', turma_id: turmaId, responsavel_nome: 'Mae', responsavel_contato: '61999999999', instituicao_id: 1,
  });
  ok(novoAluno.status === 201, 'matricula aluno', novoAluno.json);
  ok((await req(coord, 'PUT', `/alunos/${novoAluno.dados.id}`, { nome: 'Aluno Editado', matricula: 'T-999', turma_id: turmaId })).status === 200, 'edita aluno');
  ok((await req(coord, 'DELETE', `/alunos/${novoAluno.dados.id}`)).status === 200, 'remove (desativa) aluno');
  const reativado = await req(coord, 'POST', '/alunos', { nome: 'Aluno Volta', matricula: 'T-999', turma_id: turmaId, instituicao_id: 1 });
  ok(reativado.status === 201 && reativado.dados.id === novoAluno.dados.id && reativado.dados.ativo === 1, 'recadastrar matricula removida reativa o aluno', reativado.json);
  ok((await req(coord, 'POST', '/alunos', { nome: 'Outro', matricula: 'T-999', turma_id: turmaId, instituicao_id: 1 })).status === 409, 'matricula de aluno ativo repetida -> 409');
  ok((await req(coord, 'DELETE', `/turmas/${turmaId}`)).status === 200, 'desativa turma');
  ok((await req(coord, 'GET', '/turmas')).dados.every((t) => t.id !== turmaId), 'turma desativada some da lista');
  ok((await req(coord, 'GET', '/turmas?incluir_inativos=1')).dados.some((t) => t.id === turmaId), 'turma desativada aparece com incluir_inativos');
  ok((await req(coord, 'PUT', `/turmas/${turmaId}`, { nome: '9C', ativa: 1 })).status === 200, 'edita/reativa turma desativada');

  const novoProf = await req(coord, 'POST', '/usuarios', { nome: 'Prof Novo', email: 'prof.novo@easyclass.com', disciplina: 'Robotica', senha: 'abcdef', role: 'PROFESSOR', instituicao_id: 1 });
  ok(novoProf.status === 201, 'cadastra professor', novoProf.json);
  ok((await req(coord, 'PUT', `/usuarios/${novoProf.dados.id}`, { nome: 'Prof Novo', email: 'prof.novo@easyclass.com', disciplina: null, senha: 'novasenha' })).status === 200, 'redefine senha do professor');
  ok((await req(null, 'POST', '/auth/login', { email: 'prof.novo@easyclass.com', senha: 'novasenha' })).status === 200, 'professor entra com a nova senha');
  ok((await req(coord, 'POST', '/usuarios', { nome: 'X', email: 'prof.novo@easyclass.com', senha: 'abcdef', role: 'PROFESSOR' })).status === 409, 'e-mail repetido -> 409');
  ok((await req(coord, 'DELETE', `/usuarios/${novoProf.dados.id}`)).status === 200, 'desativa professor');
  ok((await req(null, 'POST', '/auth/login', { email: 'prof.novo@easyclass.com', senha: 'novasenha' })).status === 401, 'professor desativado nao entra');
  const voltou = await req(coord, 'POST', '/usuarios', { nome: 'Prof Novo', email: 'prof.novo@easyclass.com', senha: 'abcdef', role: 'PROFESSOR' });
  ok(voltou.status === 201 && voltou.dados.id === novoProf.dados.id, 'recadastrar e-mail desativado reativa a conta', voltou.json);
  ok((await req(coord, 'POST', '/usuarios', { nome: 'X', email: 'x@x.com', senha: 'abcdef', role: 'COORDENADOR' })).status === 403, 'coordenador nao cria coordenador');
  ok((await req(coord, 'PUT', '/usuarios/1', { senha: 'hackeado' })).status === 403, 'coordenador nao troca a senha do admin');
  ok((await req(coord, 'DELETE', '/usuarios/1')).status === 403, 'coordenador nao desativa o admin');
  ok((await req(coord, 'DELETE', '/usuarios/2')).status === 403, 'coordenador nao desativa coordenador');
  ok((await req(admin, 'DELETE', '/usuarios/1')).status === 400, 'admin nao desativa a si mesmo');
  ok((await req(null, 'POST', '/auth/login', { email: 'admin@easyclass.com', senha: '123456' })).status === 200, 'admin continua entrando');
  ok((await req(prof, 'POST', '/usuarios', { nome: 'X', email: 'y@x.com', senha: 'abcdef' })).status === 403, 'professor nao cadastra usuario');
  ok((await req(prof, 'POST', '/instituicoes', { nome: 'X' })).status === 403, 'professor nao cria escola');

  const tipo = await req(coord, 'POST', '/tipos-avaliacao', { instituicao_id: 1, nome: 'Projeto', icone: 'bulb-outline', cor: '#123456', modo: 'misto', descricao: null, removivel: 1 });
  ok(tipo.status === 201, 'cria tipo de avaliacao', tipo.json);
  ok((await req(coord, 'DELETE', `/tipos-avaliacao/${tipo.dados.id}`)).status === 200, 'remove tipo de avaliacao');
  const mencao = await req(coord, 'POST', '/mencoes', { instituicao_id: 1, codigo: 'XX', nome: 'Teste', cor: '#000000', nota_min: 0, nota_max: 1 });
  ok(mencao.status === 201, 'cria mencao', mencao.json);
  ok((await req(coord, 'DELETE', `/mencoes/${mencao.dados.id}`)).status === 200, 'remove mencao');

  console.log('\nAdministracao');
  const escola = await req(admin, 'POST', '/instituicoes', { nome: 'Escola Teste', endereco: null, telefone: null, email: null, cor: '#336699' });
  ok(escola.status === 201, 'cria escola', escola.json);
  const escolaId = escola.dados.id;
  ok((await req(admin, 'PUT', `/instituicoes/${escolaId}`, { nome: 'Escola Teste', telefone: '123' })).status === 200, 'edita escola');
  const coordNova = await req(admin, 'POST', '/usuarios', { nome: 'Coord Teste', email: 'coord.teste@easyclass.com', senha: 'abcdef', role: 'COORDENADOR', instituicao_id: escolaId });
  ok(coordNova.status === 201 && coordNova.dados.instituicao_id === escolaId, 'cria coordenador na escola escolhida', coordNova.json);
  const discAdm = await req(admin, 'POST', '/disciplinas', { nome: 'Disciplina nova', instituicao_id: escolaId });
  ok(discAdm.status === 201 && discAdm.dados.instituicao_id === escolaId, 'cria disciplina na escola escolhida', discAdm.json);
  ok((await req(admin, 'POST', '/turmas', { nome: 'T', instituicao_id: escolaId, professor_id: 3 })).status === 403, 'nao vincula professor de outra escola a turma');
  const turmaAdm = await req(admin, 'POST', '/turmas', { nome: 'T', instituicao_id: escolaId, disciplina_id: discAdm.dados.id });
  ok(turmaAdm.status === 201, 'cria turma na escola escolhida', turmaAdm.json);
  // Edicoes do admin em outra escola, com os corpos que o app envia (sem instituicao_id).
  const discEditada = await req(admin, 'PUT', '/disciplinas/7', { nome: 'Matemática', descricao: 'Ementa' });
  ok(discEditada.status === 200 && discEditada.dados.instituicao_id === 2, 'admin edita disciplina de outra escola sem muda-la de escola', discEditada.json);
  const turmaEditada = await req(admin, 'PUT', '/turmas/4', {
    nome: '7º Ano A', serie: '7º Ano', disciplina_id: 7, professor_id: 8, ano_letivo: 2026, periodo: 'Manhã', descricao: null,
  });
  ok(turmaEditada.status === 200 && turmaEditada.dados.instituicao_id === 2, 'admin edita turma de outra escola', turmaEditada.json);
  const alunoEditado = await req(admin, 'PUT', '/alunos/14', {
    nome: 'Davi Lucca Ramos', email: null, matricula: '2027001', turma_id: 4, responsavel_nome: 'Simone Ramos', responsavel_contato: null,
  });
  ok(alunoEditado.status === 200 && alunoEditado.dados.instituicao_id === 2, 'admin edita aluno de outra escola', alunoEditado.json);
  ok((await req(admin, 'PUT', '/turmas/4', { professor_id: 3 })).status === 403, 'admin nao poe professor da escola 1 em turma da escola 2');
  ok((await req(admin, 'DELETE', '/instituicoes/1')).status === 409, 'excluir escola com dados vinculados -> 409 com mensagem');
  const escolaVazia = await req(admin, 'POST', '/instituicoes', { nome: 'Escola Vazia' });
  ok((await req(admin, 'DELETE', `/instituicoes/${escolaVazia.dados.id}`)).status === 200, 'exclui escola sem vinculos');

  console.log('\nIsolamento entre escolas');
  ok((await req(coord2, 'GET', `/turmas/${turma1.id}`)).status === 404, 'nao le turma de outra escola');
  ok((await req(coord2, 'PUT', `/turmas/${turma1.id}`, { nome: 'hack' })).status === 404, 'nao altera turma de outra escola');
  ok((await req(coord2, 'PUT', `/alunos/${aluno1.id}`, { nome: 'hack' })).status === 404, 'nao altera aluno de outra escola');
  ok((await req(prof2, 'PUT', `/avaliacoes/${avId}`, { titulo: 'hack' })).status === 404, 'nao altera avaliacao de outra escola');
  ok((await req(prof2, 'POST', '/questoes', { avaliacao_id: avId, enunciado: 'hack' })).status === 403, 'nao cria questao em avaliacao de outra escola');
  ok((await req(prof2, 'POST', '/desempenhos', { avaliacao_id: avId, aluno_id: aluno1.id, nota_numerica: 0 })).status === 404, 'nao lanca nota em outra escola');
  ok((await req(prof2, 'PUT', '/frequencias/chamada', { turma_id: turma1.id, data: '2026-11-10', registros: [] })).status === 404, 'nao apaga chamada de outra escola');
  ok((await req(prof2, 'GET', `/frequencias?turma_id=${turma1.id}`)).status === 404, 'nao le chamada de outra escola');
  ok((await req(prof2, 'GET', `/feedbacks?aluno_id=${aluno1.id}`)).dados.length === 0, 'nao le feedbacks de outra escola');
  ok((await req(prof2, 'GET', `/desempenhos?aluno_id=${aluno1.id}`)).dados.length === 0, 'nao le notas de outra escola');
  ok((await req(prof2, 'GET', `/desempenhos/${des.dados.id}`)).status === 404, 'nao le nota de outra escola por id');
  ok((await req(prof2, 'DELETE', `/desempenhos/${des.dados.id}`)).status === 404, 'nao apaga nota de outra escola');
  ok((await req(coord2, 'PUT', '/usuarios/3', { senha: 'hack12' })).status === 403, 'nao altera professor de outra escola');
  ok((await req(coord2, 'POST', '/disciplinas', { nome: 'x', instituicao_id: 1 })).status === 403, 'nao cria disciplina em outra escola');
  ok((await req(coord2, 'PUT', `/turmas/${d2.turmas[0].id}`, { professor_id: 3 })).status === 403, 'nao vincula professor de outra escola');
  ok((await req(coord2, 'POST', '/alunos', { nome: 'x', matricula: 'zz-1', turma_id: turma1.id })).status === 403, 'nao matricula aluno em turma de outra escola');
  ok((await req(prof2, 'POST', '/avaliacoes', { turma_id: d2.turmas[0].id, titulo: 'x', tipo_id: 1 })).status === 403, 'nao usa tipo de avaliacao de outra escola');
  ok((await req(prof2, 'POST', '/grupos', { turma_id: turma1.id, nome: 'hack' })).status === 403, 'nao cria grupo em turma de outra escola');

  console.log('\nLimpeza');
  ok((await req(prof, 'DELETE', `/desempenhos/${des.dados.id}`)).status === 200, 'remove desempenho');
  ok((await req(prof, 'DELETE', `/avaliacoes/${avId}`)).status === 200, 'remove avaliacao (questoes em cascata)');
} catch (erro) {
  falhas += 1;
  console.error('\nERRO INESPERADO:', erro);
} finally {
  servidor.close();
  await pool.end();
}

console.log(falhas ? `\n${falhas} falha(s).` : '\nTodos os testes passaram.');
process.exit(falhas ? 1 : 0);
