import React from 'react';
import {
  render, screen, fireEvent, waitFor,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams, __roteador as roteador } from 'expo-router';

import { ProvedorAutenticacao } from '../src/contextos/ContextoAutenticacao';
import { ProvedorDados } from '../src/contextos/ContextoDados';
import { ProvedorPreferencias } from '../src/contextos/ContextoPreferencias';
import { ProvedorToast } from '../src/contextos/ContextoToast';
import * as servicoApi from '../src/servicos/api';

import TelaLogin from '../src/telas/TelaLogin';
import TelaPerfil from '../src/telas/TelaPerfil';
import TelaMais from '../src/telas/TelaMais';
import TelaExportar from '../src/telas/TelaExportar';
import TelaBoletim from '../src/telas/TelaBoletim';
import TelaTiposAvaliacao from '../src/telas/TelaTiposAvaliacao';
import TelaInicioProfessor from '../src/telas/professor/TelaInicioProfessor';
import TelaAgenda from '../src/telas/professor/TelaAgenda';
import TelaAlunosProfessor from '../src/telas/professor/TelaAlunosProfessor';
import TelaTurma from '../src/telas/professor/TelaTurma';
import TelaChamada from '../src/telas/professor/TelaChamada';
import TelaNotasAvaliacao from '../src/telas/professor/TelaNotasAvaliacao';
import TelaQuestoesAvaliacao from '../src/telas/professor/TelaQuestoesAvaliacao';
import TelaResultadoAluno from '../src/telas/professor/TelaResultadoAluno';
import TelaPerfilAluno from '../src/telas/professor/TelaPerfilAluno';
import TelaColegas from '../src/telas/professor/TelaColegas';
import TelaPainelCoordenacao from '../src/telas/coordenacao/TelaPainelCoordenacao';
import TelaCadastroTurma from '../src/telas/coordenacao/TelaCadastroTurma';
import TelaCadastroAluno from '../src/telas/coordenacao/TelaCadastroAluno';
import TelaCadastroProfessor from '../src/telas/coordenacao/TelaCadastroProfessor';
import TelaCadastroDisciplina from '../src/telas/coordenacao/TelaCadastroDisciplina';
import TelaPainelAdmin from '../src/telas/admin/TelaPainelAdmin';
import TelaCadastroInstituicao from '../src/telas/admin/TelaCadastroInstituicao';
import TelaCadastroCoordenador from '../src/telas/admin/TelaCadastroCoordenador';

// Dados reais capturados da API (seed do banco) para cada perfil.
const FIXTURES = {
  professor: { usuario: require('./dados/usuario-professor.json'), dados: require('./dados/dados-professor.json') },
  coordenacao: { usuario: require('./dados/usuario-coordenacao.json'), dados: require('./dados/dados-coordenacao.json') },
  admin: { usuario: require('./dados/usuario-admin.json'), dados: require('./dados/dados-admin.json') },
};

jest.mock('../src/servicos/api', () => {
  const estado = { usuario: null, dados: null };
  return {
    __estado: estado,
    api: {
      get: jest.fn(async (caminho) => (caminho === '/dados-iniciais' ? estado.dados : [])),
      post: jest.fn(async (caminho, corpo) => ({ id: 900, ...corpo })),
      put: jest.fn(async (caminho, corpo) => ({ id: Number(caminho.split('/').pop()) || 1, ...corpo })),
      del: jest.fn(async () => ({})),
    },
    obterToken: jest.fn(async () => 'token'),
    definirToken: jest.fn(async () => {}),
    euApi: jest.fn(async () => estado.usuario),
    loginApi: jest.fn(),
    alterarSenhaApi: jest.fn(async () => ({ alterada: true })),
  };
});

const { api } = servicoApi;
const METRICAS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

function renderizar(Tela, { papel = 'professor', params = {}, logado = true } = {}) {
  servicoApi.__estado.usuario = logado ? FIXTURES[papel].usuario : null;
  servicoApi.__estado.dados = JSON.parse(JSON.stringify(FIXTURES[papel].dados));
  servicoApi.obterToken.mockResolvedValue(logado ? 'token' : null);
  useLocalSearchParams.mockReturnValue(params);
  return render(
    <SafeAreaProvider initialMetrics={METRICAS}>
      <ProvedorAutenticacao>
        <ProvedorDados>
          <ProvedorPreferencias>
            <ProvedorToast>
              <Tela />
            </ProvedorToast>
          </ProvedorPreferencias>
        </ProvedorDados>
      </ProvedorAutenticacao>
    </SafeAreaProvider>
  );
}

const aparece = async (texto) => expect((await screen.findAllByText(texto)).length).toBeGreaterThan(0);

let errosConsole;
beforeEach(() => {
  jest.clearAllMocks();
  errosConsole = jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  // Qualquer console.error (chave duplicada, prop inválida, erro de render...) reprova o teste.
  // Exceção: o aviso de act() vem de carregamentos assíncronos que terminam após o teste.
  const erros = errosConsole.mock.calls.map((c) => String(c[0])).filter((m) => !m.includes('not wrapped in act'));
  expect(erros.map((m) => m.slice(0, 300))).toEqual([]);
  errosConsole.mockRestore();
});

describe('todas as telas renderizam com dados reais', () => {
  const CASOS = [
    ['professor', TelaInicioProfessor, {}, 'Olá, Mariana!'],
    ['professor', TelaAgenda, {}, 'Agenda'],
    ['professor', TelaAlunosProfessor, {}, 'Ana Beatriz Ferreira'],
    ['professor', TelaMais, {}, 'Tipos de avaliação'],
    ['professor', TelaTurma, { turmaId: '1' }, '9º Ano A'],
    ['professor', TelaChamada, { turmaId: '1' }, 'Gabriel Henrique Rocha'],
    ['professor', TelaBoletim, { turmaId: '1' }, 'Média da turma'],
    ['professor', TelaNotasAvaliacao, { avaliacaoId: '1' }, 'Prova — Interpretação de Texto'],
    ['professor', TelaQuestoesAvaliacao, { avaliacaoId: '1' }, 'Questões'],
    ['professor', TelaResultadoAluno, { avaliacaoId: '1', alunoId: '1' }, 'Ana Beatriz Ferreira'],
    ['professor', TelaPerfilAluno, { alunoId: '1' }, 'Feedbacks e ocorrências'],
    ['professor', TelaTiposAvaliacao, {}, 'Régua de avaliação'],
    ['professor', TelaColegas, {}, 'Colegas'],
    ['professor', TelaPerfil, {}, 'Alterar senha'],
    ['professor', TelaExportar, {}, 'Exportar dados'],
    ['coordenacao', TelaPainelCoordenacao, {}, 'Precisa de atenção'],
    ['coordenacao', TelaCadastroTurma, {}, '8º Ano B'],
    ['coordenacao', TelaCadastroAluno, {}, 'Larissa Costa Silva'],
    ['coordenacao', TelaCadastroProfessor, {}, 'Rafael Souza'],
    ['coordenacao', TelaCadastroDisciplina, {}, 'Disciplinas'],
    ['coordenacao', TelaBoletim, { turmaId: '2' }, 'Boletim'],
    ['coordenacao', TelaMais, {}, 'Disciplinas'],
    ['admin', TelaPainelAdmin, {}, 'Colégio Vale Verde'],
    ['admin', TelaCadastroInstituicao, {}, 'Escolas'],
    ['admin', TelaCadastroCoordenador, {}, 'Coordenadores'],
    ['admin', TelaTiposAvaliacao, {}, 'Escola'],
    ['admin', TelaCadastroTurma, {}, '7º Ano A'],
    ['admin', TelaMais, {}, 'Turmas'],
  ];

  test.each(CASOS)('%s: %p', async (papel, Tela, params, texto) => {
    await renderizar(Tela, { papel, params });
    await aparece(texto);
  });

  test('turma inexistente mostra mensagem em vez de quebrar', async () => {
    await renderizar(TelaTurma, { params: { turmaId: '999' } });
    await aparece('Turma não encontrada');
  });
});

describe('fluxos principais', () => {
  test('login com senha errada mostra o erro', async () => {
    servicoApi.loginApi.mockRejectedValueOnce(Object.assign(new Error('Credenciais invalidas.'), { status: 401 }));
    await renderizar(TelaLogin, { logado: false });
    await fireEvent.changeText(await screen.findByLabelText('E-mail'), 'professor@easyclass.com');
    await fireEvent.changeText(screen.getByLabelText('Senha'), 'errada');
    await fireEvent.press(screen.getAllByText('Entrar').pop());
    await aparece('E-mail ou senha incorretos.');
  });

  test('login sem conexão mostra aviso amigável', async () => {
    servicoApi.loginApi.mockRejectedValueOnce(Object.assign(new Error('x'), { semConexao: true }));
    await renderizar(TelaLogin, { logado: false });
    await fireEvent.changeText(await screen.findByLabelText('E-mail'), 'a@b.com');
    await fireEvent.changeText(screen.getByLabelText('Senha'), '123456');
    await fireEvent.press(screen.getAllByText('Entrar').pop());
    await aparece(/Verifique sua internet/);
  });

  test('chamada: marca falta e grava o dia inteiro', async () => {
    api.put.mockImplementation(async (caminho, corpo) => corpo.registros.map((r, i) => ({
      id: i + 1, turma_id: corpo.turma_id, aluno_id: r.aluno_id, data: corpo.data, presente: r.presente ? 1 : 0, justificativa: r.justificativa,
    })));
    await renderizar(TelaChamada, { params: { turmaId: '1' } });
    await fireEvent.press(await screen.findByText('Gabriel Henrique Rocha'));
    await fireEvent.press(await screen.findByText('Salvar chamada · 1 falta(s)'));
    await waitFor(() => expect(api.put).toHaveBeenCalled());
    const [caminho, corpo] = api.put.mock.calls[0];
    expect(caminho).toBe('/frequencias/chamada');
    expect(corpo.registros).toHaveLength(5);
    expect(corpo.registros.find((r) => r.aluno_id === 4)).toEqual({ aluno_id: 4, presente: false, justificativa: null });
    expect(corpo.registros.filter((r) => r.presente)).toHaveLength(4);
    await aparece('Chamada salva');
    api.put.mockReset();
  });

  test('lançar nota: salva e avança para o próximo aluno', async () => {
    await renderizar(TelaResultadoAluno, { params: { avaliacaoId: '1', alunoId: '1' } });
    const campoNota = await screen.findByLabelText('—');
    await fireEvent.changeText(campoNota, '9,5');
    await fireEvent.press(screen.getByText('Salvar alterações'));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/desempenhos', expect.objectContaining({
      avaliacao_id: 1, aluno_id: 1, nota_numerica: 9.5, respostas: [true, true, false],
    })));
    // No seed só a Isabela (id 5) está sem nota nesta avaliação: o app avança para ela.
    await waitFor(() => expect(roteador.replace).toHaveBeenCalledWith('/professor/resultado-aluno/1/5'));
  });

  test('lançar nota: recusa nota fora de 0 a 10', async () => {
    await renderizar(TelaResultadoAluno, { params: { avaliacaoId: '1', alunoId: '1' } });
    await fireEvent.changeText(await screen.findByLabelText('—'), '11');
    await fireEvent.press(screen.getByText('Salvar alterações'));
    await aparece('Informe uma nota entre 0 e 10.');
    expect(api.post).not.toHaveBeenCalled();
  });

  test('nova avaliação na agenda envia data, trimestre e peso', async () => {
    await renderizar(TelaAgenda);
    await fireEvent.press(await screen.findByLabelText('Nova avaliação'));
    await fireEvent.changeText(await screen.findByLabelText('Título *'), 'Prova de frações');
    await fireEvent.changeText(screen.getByLabelText('Peso na média'), '2,5');
    await fireEvent.press(screen.getByText('Criar avaliação'));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/avaliacoes', expect.objectContaining({
      titulo: 'Prova de frações', turma_id: 1, peso: 2.5, trimestre: expect.any(Number), data_aplicacao: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    })));
  });

  test('diário de classe registra aula com data', async () => {
    await renderizar(TelaTurma, { params: { turmaId: '1' } });
    await fireEvent.press(await screen.findByLabelText('Aula'));
    await fireEvent.changeText(await screen.findByLabelText('Conteúdo da aula *'), 'Orações subordinadas');
    await fireEvent.press(screen.getByText('Salvar no diário'));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/conteudos', expect.objectContaining({
      turma_id: '1', titulo: 'Orações subordinadas', data_aula: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    })));
  });

  test('grupos: cria grupo e define os integrantes', async () => {
    api.put.mockImplementationOnce(async (caminho, corpo) => ({ grupo_id: 900, aluno_ids: corpo.aluno_ids }));
    await renderizar(TelaTurma, { params: { turmaId: '1' } });
    await fireEvent.press(await screen.findByText(/^Grupos/));
    await aparece('Grupo Capitu');
    await fireEvent.press(screen.getByText('Novo grupo'));
    await fireEvent.changeText(await screen.findByLabelText('Nome do grupo *'), 'Grupo Machado');
    await fireEvent.press(screen.getByLabelText('Ana Beatriz Ferreira'));
    await fireEvent.press(screen.getByText('Salvar grupo'));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/grupos', expect.objectContaining({ turma_id: 1, nome: 'Grupo Machado' })));
    await waitFor(() => expect(api.put).toHaveBeenCalledWith('/grupos/900/alunos', { aluno_ids: [1] }));
    await aparece('Grupo Machado');
  });

  test('cadastro valida obrigatórios e cria aluno', async () => {
    await renderizar(TelaCadastroAluno, { papel: 'coordenacao' });
    await fireEvent.press(await screen.findByLabelText('Novo Aluno'));
    await fireEvent.press(await screen.findByText('Cadastrar'));
    expect(await screen.findAllByText('Campo obrigatório.')).toHaveLength(2);
    expect(api.post).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText('Nome completo *'), 'Pedro Lima');
    await fireEvent.changeText(screen.getByLabelText('Matrícula *'), '2026999');
    await fireEvent.press(screen.getByText('Cadastrar'));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/alunos', expect.objectContaining({
      nome: 'Pedro Lima', matricula: '2026999', instituicao_id: 1,
    })));
  });

  test('exportar gera PDF e abre o compartilhamento', async () => {
    await renderizar(TelaExportar);
    await fireEvent.press(await screen.findByText(/^Exportar \d+ registro/));
    await waitFor(() => expect(Sharing.shareAsync).toHaveBeenCalledWith(
      expect.stringMatching(/\.pdf$/), expect.objectContaining({ mimeType: 'application/pdf' })
    ));
  });

  test('exportar planilha do boletim', async () => {
    await renderizar(TelaBoletim, { params: { turmaId: '1' } });
    await fireEvent.press(await screen.findByLabelText('Exportar boletim'));
    await fireEvent.press(await screen.findByText('Planilha'));
    await waitFor(() => expect(Sharing.shareAsync).toHaveBeenCalledWith(
      expect.stringMatching(/boletim-9-ano-a-.*\.csv$/), expect.objectContaining({ mimeType: 'text/csv' })
    ));
  });

  test('painel do admin mostra e abre as funções da coordenação', async () => {
    await renderizar(TelaPainelAdmin, { papel: 'admin' });
    await aparece('Funções da coordenação');
    await fireEvent.press(await screen.findByLabelText('Painel e alertas'));
    expect(roteador.navigate).toHaveBeenCalledWith('/coordenacao/painel');
    for (const [rotulo, rota] of [['Turmas', '/coordenacao/turmas'], ['Alunos', '/coordenacao/alunos'], ['Professores', '/coordenacao/professores'], ['Disciplinas', '/coordenacao/disciplinas'], ['Tipos de avaliação', '/coordenacao/avaliacao-config']]) {
      await fireEvent.press(screen.getByLabelText(rotulo));
      expect(roteador.navigate).toHaveBeenCalledWith(rota);
    }
  });

  test('trocar senha confere a confirmação antes de enviar', async () => {
    await renderizar(TelaPerfil);
    await fireEvent.press(await screen.findByText('Alterar senha'));
    await fireEvent.changeText(await screen.findByLabelText('Senha atual'), '123456');
    await fireEvent.changeText(screen.getByLabelText('Nova senha'), 'nova-senha');
    await fireEvent.changeText(screen.getByLabelText('Confirme a nova senha'), 'outra');
    await fireEvent.press(screen.getByText('Salvar nova senha'));
    await aparece('A confirmação não confere com a nova senha.');
    expect(servicoApi.alterarSenhaApi).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText('Confirme a nova senha'), 'nova-senha');
    await fireEvent.press(screen.getByText('Salvar nova senha'));
    await waitFor(() => expect(servicoApi.alterarSenhaApi).toHaveBeenCalledWith('123456', 'nova-senha'));
  });
});
