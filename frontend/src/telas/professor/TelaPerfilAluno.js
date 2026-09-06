import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores, sombra } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useToast } from '../../contextos/ContextoToast';
import { api } from '../../servicos/api';
import { ResultadoAvaliacao } from '../../modelos/Avaliacao';
import LayoutApp from '../../componentes/LayoutApp';
import Avatar, { iniciaisDe } from '../../componentes/Avatar';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import EstadoVazio from '../../componentes/EstadoVazio';
import MencaoBadge from '../../componentes/MencaoBadge';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';
import { SeletorOpcao } from '../../componentes/Seletores';

const CATEGORIAS = [
  { valor: 'geral', rotulo: 'Geral', icone: 'chatbubble-outline' },
  { valor: 'elogio', rotulo: 'Elogio', icone: 'thumbs-up-outline' },
  { valor: 'atencao', rotulo: 'Atenção', icone: 'alert-circle-outline' },
];
const COR_CATEGORIA = { geral: Cores.azul, elogio: Cores.verde, atencao: Cores.coral };

function formatarData(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR');
}

/**
 * Perfil detalhado do aluno: dados + avaliações/menções + feedbacks do professor.
 */
export default function TelaPerfilAluno() {
  const router = useRouter();
  const { alunoId } = useLocalSearchParams();
  const {
    buscarAlunoPorId, buscarTurmaPorId, buscarInstituicaoPorId, professores,
    resultados, buscarAvaliacaoPorId, buscarTipoPorId, buscarMencaoPorCodigo, recarregarDados,
  } = useDados();
  const { usuario } = useAutenticacao();
  const { mostrarToast } = useToast();

  const aluno = buscarAlunoPorId(alunoId);

  const [feedbacks, setFeedbacks] = useState([]);
  const [carregandoFeedbacks, setCarregandoFeedbacks] = useState(true);
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('geral');
  const [enviando, setEnviando] = useState(false);
  const [erroFeedback, setErroFeedback] = useState('');
  const [paraExcluir, setParaExcluir] = useState(null);

  const carregarFeedbacks = useCallback(async () => {
    if (!alunoId) return;
    setCarregandoFeedbacks(true);
    try {
      const lista = await api.get(`/feedbacks?aluno_id=${alunoId}`);
      setFeedbacks(lista || []);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível carregar os feedbacks.', 'erro');
    } finally {
      setCarregandoFeedbacks(false);
    }
  }, [alunoId, mostrarToast]);

  useEffect(() => { carregarFeedbacks(); }, [carregarFeedbacks]);

  const atualizarTudo = useCallback(async () => {
    await Promise.all([recarregarDados(), carregarFeedbacks()]);
  }, [recarregarDados, carregarFeedbacks]);

  if (!aluno) {
    return (
      <LayoutApp titulo="Aluno" podeVoltar>
        <EstadoVazio icone="alert-circle-outline" titulo="Aluno não encontrado" />
      </LayoutApp>
    );
  }

  const turma = buscarTurmaPorId(aluno.turmaId);
  const inst = turma && buscarInstituicaoPorId(turma.instituicaoId);
  const meus = resultados.filter(r => r.alunoId === alunoId);

  const notas = meus.map(r => new ResultadoAvaliacao(r).obterNota10());
  const media = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length) : null;

  const nomeAutor = (professorId) => {
    if (String(professorId) === String(usuario?.id)) return 'Você';
    return professores.find((p) => String(p.id) === String(professorId))?.nome || 'Professor(a)';
  };

  const enviarFeedback = async () => {
    if (!texto.trim()) { setErroFeedback('Escreva o feedback antes de enviar.'); return; }
    setEnviando(true);
    try {
      setErroFeedback('');
      const criado = await api.post('/feedbacks', {
        aluno_id: alunoId,
        professor_id: usuario?.id,
        texto: texto.trim(),
        categoria,
      });
      setFeedbacks((lista) => [criado, ...lista]);
      setTexto('');
      setCategoria('geral');
      mostrarToast('Feedback adicionado.');
    } catch (erro) {
      setErroFeedback(erro.message || 'Não foi possível salvar o feedback.');
    } finally {
      setEnviando(false);
    }
  };

  const confirmarExcluirFeedback = async () => {
    try {
      await api.del(`/feedbacks/${paraExcluir}`);
      setFeedbacks((lista) => lista.filter((item) => item.id !== paraExcluir));
      mostrarToast('Feedback removido.');
      setParaExcluir(null);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível remover o feedback.', 'erro');
      setParaExcluir(null);
    }
  };

  return (
    <LayoutApp titulo={aluno.nome} subtitulo={`${turma?.nome || ''} · ${inst?.nome || ''}`} podeVoltar aoAtualizar={atualizarTudo}>
      {/* Cartão de perfil */}
      <View style={e.cabecalho}>
        <Avatar iniciais={iniciaisDe(aluno.nome)} tamanho={72} cor={Cores.verde} />
        <Text style={e.nome}>{aluno.nome}</Text>
        <View style={e.linhaInfo}>
          <View style={e.infoBloco}>
            <Text style={e.infoRotulo}>Matrícula</Text>
            <Text style={e.infoValor}>{aluno.matricula}</Text>
          </View>
          <View style={e.divisor} />
          <View style={e.infoBloco}>
            <Text style={e.infoRotulo}>Avaliações</Text>
            <Text style={e.infoValor}>{meus.length}</Text>
          </View>
          <View style={e.divisor} />
          <View style={e.infoBloco}>
            <Text style={e.infoRotulo}>Média</Text>
            <Text style={[e.infoValor, { color: media == null ? Cores.textoClaro : media >= 6 ? Cores.verde : Cores.coral }]}>
              {media == null ? '—' : media.toFixed(1)}
            </Text>
          </View>
        </View>
      </View>

      <Text style={e.secao}>Desempenho nas avaliações</Text>
      {meus.length === 0 ? (
        <View style={e.cartaoVazio}>
          <Text style={e.vazioTexto}>Este aluno ainda não possui resultados registrados.</Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {meus.map((r, i) => {
            const aval = buscarAvaliacaoPorId(r.avaliacaoId);
            const tipo = aval && buscarTipoPorId(aval.tipo);
            const res = new ResultadoAvaliacao(r);
            const nota = res.obterNota10();
            const cod = res.obterMencao();
            const def = buscarMencaoPorCodigo(cod);
            return (
              <EntradaAnimada key={r.id} indice={i}>
                <LinhaLista
                  iconeAvatar={tipo?.icone || 'document-text-outline'}
                  corAvatar={tipo?.cor || Cores.azul}
                  titulo={aval?.titulo || 'Avaliação'}
                  subtitulo={`${tipo?.nome || ''} · ${aval?.data || ''}`}
                  aoPressionar={() => router.navigate(`/professor/resultado-aluno/${r.avaliacaoId}/${alunoId}`)}
                  direita={
                    <View style={e.direita}>
                      <MencaoBadge codigo={cod} cor={def?.cor || Cores.roxo} tamanho="pequeno" />
                      <View style={[e.pilula, { backgroundColor: nota >= 6 ? Cores.verde : Cores.coral }]}>
                        <Text style={e.pilulaTexto}>{nota.toFixed(1)}</Text>
                      </View>
                    </View>
                  }
                />
              </EntradaAnimada>
            );
          })}
        </View>
      )}

      {/* FEEDBACKS */}
      <Text style={[e.secao, { marginTop: 24 }]}>💬 Feedbacks ({feedbacks.length})</Text>

      <View style={e.cartaoNovoFeedback}>
        <Campo
          valor={texto}
          aoMudar={setTexto}
          multiline
          placeholder="Escreva um comentário sobre o desenvolvimento do aluno..."
        />
        <SeletorOpcao opcoes={CATEGORIAS} valor={categoria} aoSelecionar={setCategoria} cor={COR_CATEGORIA[categoria]} />
        {erroFeedback ? <Text style={e.erro}>{erroFeedback}</Text> : null}
        <Botao
          titulo="Adicionar feedback"
          icone="send-outline"
          aoPressionar={enviarFeedback}
          carregando={enviando}
          cor={COR_CATEGORIA[categoria]}
          style={{ marginTop: 4 }}
        />
      </View>

      {!carregandoFeedbacks && feedbacks.length === 0 ? (
        <View style={e.cartaoVazio}>
          <Text style={e.vazioTexto}>Nenhum feedback registrado ainda.</Text>
        </View>
      ) : (
        <View style={{ gap: 10, marginTop: 12 }}>
          {feedbacks.map((fb, i) => (
            <EntradaAnimada key={fb.id} indice={i}>
              <View style={e.cartaoFeedback}>
                <View style={e.feedbackTopo}>
                  <View style={[e.tagCategoria, { backgroundColor: (COR_CATEGORIA[fb.categoria] || Cores.azul) + '22' }]}>
                    <Text style={[e.tagCategoriaTexto, { color: COR_CATEGORIA[fb.categoria] || Cores.azul }]}>
                      {CATEGORIAS.find((c) => c.valor === fb.categoria)?.rotulo || 'Geral'}
                    </Text>
                  </View>
                  <Ionicons
                    name="trash-outline" size={18} color={Cores.coral}
                    onPress={() => setParaExcluir(fb.id)} style={{ paddingHorizontal: 4 }}
                  />
                </View>
                <Text style={e.feedbackTexto}>{fb.texto}</Text>
                <Text style={e.feedbackRodape}>{nomeAutor(fb.professor_id)} · {formatarData(fb.created_at)}</Text>
              </View>
            </EntradaAnimada>
          ))}
        </View>
      )}

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir este feedback?"
        aoConfirmar={confirmarExcluirFeedback}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  cabecalho: {
    backgroundColor: Cores.fundo, borderRadius: 18, padding: 22, alignItems: 'center',
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(3), marginBottom: 20,
  },
  nome: { fontSize: 20, fontWeight: '900', color: Cores.texto, marginTop: 12 },
  linhaInfo: { flexDirection: 'row', alignItems: 'center', marginTop: 16, alignSelf: 'stretch', justifyContent: 'space-around' },
  infoBloco: { alignItems: 'center', flex: 1 },
  divisor: { width: 1, height: 32, backgroundColor: Cores.bordaSuave },
  infoRotulo: { fontSize: 11, color: Cores.textoClaro, fontWeight: '700', textTransform: 'uppercase' },
  infoValor: { fontSize: 18, fontWeight: '900', color: Cores.texto, marginTop: 2 },
  secao: { fontSize: 15, fontWeight: '800', color: Cores.primaria, marginBottom: 12 },
  cartaoVazio: {
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 22, alignItems: 'center',
    borderWidth: 1, borderColor: Cores.bordaSuave,
  },
  direita: { flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 4 },
  pilula: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pilulaTexto: { color: Cores.branco, fontWeight: '800', fontSize: 13 },
  cartaoNovoFeedback: {
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 14, marginBottom: 4,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(2),
  },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 2, marginBottom: 4 },
  cartaoFeedback: {
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Cores.bordaSuave,
  },
  feedbackTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tagCategoria: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  tagCategoriaTexto: { fontSize: 11, fontWeight: '800' },
  feedbackTexto: { fontSize: 14, color: Cores.texto, marginTop: 8, lineHeight: 19 },
  feedbackRodape: { fontSize: 11, color: Cores.textoClaro, marginTop: 8, fontWeight: '600' },
});
