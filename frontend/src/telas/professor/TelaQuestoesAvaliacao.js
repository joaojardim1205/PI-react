import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { Cores, sombra } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import EstadoVazio from '../../componentes/EstadoVazio';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

const formVazio = { enunciado: '', competencia: '', peso: '1' };

/**
 * Editor das questões de uma avaliação: criar, editar, excluir e reordenar.
 * Cada questão vira uma linha em "Desempenho por questão" ao lançar o
 * resultado do aluno (TelaResultadoAluno.js).
 */
export default function TelaQuestoesAvaliacao() {
  const { avaliacaoId } = useLocalSearchParams();
  const { buscarAvaliacaoPorId, adicionarQuestao, atualizarQuestao, removerQuestao } = useDados();

  const avaliacao = buscarAvaliacaoPorId(avaliacaoId);

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(formVazio);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erroLocal, setErroLocal] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (!avaliacao) {
    return (
      <LayoutApp titulo="Questões" podeVoltar>
        <View style={e.vazio}>
          <Ionicons name="alert-circle-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Avaliação não encontrada.</Text>
        </View>
      </LayoutApp>
    );
  }

  const questoes = avaliacao.questoes || [];
  const definir = (chave) => (valor) => setForm((p) => ({ ...p, [chave]: valor }));

  const abrirNovo = () => {
    setEditandoId(null);
    setForm({ ...formVazio, peso: '1' });
    setErroLocal('');
    setModalAberto(true);
  };

  const abrirEdicao = (questao) => {
    setEditandoId(questao.id);
    setForm({ enunciado: questao.enunciado, competencia: questao.competencia, peso: String(questao.peso) });
    setErroLocal('');
    setModalAberto(true);
  };

  const salvar = async () => {
    if (!form.enunciado.trim()) { setErroLocal('Escreva o enunciado da questão.'); return; }
    const peso = parseFloat(String(form.peso).replace(',', '.')) || 1;
    setSalvando(true);
    try {
      setErroLocal('');
      if (editandoId) {
        const atual = questoes.find((q) => q.id === editandoId);
        await atualizarQuestao(editandoId, avaliacaoId, {
          enunciado: form.enunciado.trim(), competencia: form.competencia.trim(), peso, ordem: atual?.ordem || 1,
        });
      } else {
        await adicionarQuestao({
          avaliacaoId, enunciado: form.enunciado.trim(), competencia: form.competencia.trim(),
          peso, ordem: questoes.length + 1,
        });
      }
      setModalAberto(false);
    } catch (falha) {
      setErroLocal(falha.message || 'Não foi possível salvar a questão.');
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExcluir = async () => {
    try {
      await removerQuestao(paraExcluir, avaliacaoId);
      setParaExcluir(null);
    } catch (falha) {
      setErroLocal(falha.message || 'Não foi possível excluir a questão.');
      setParaExcluir(null);
    }
  };

  const mover = async (questao, direcao) => {
    const indice = questoes.findIndex((q) => q.id === questao.id);
    const indiceAlvo = indice + direcao;
    if (indiceAlvo < 0 || indiceAlvo >= questoes.length) return;
    const alvo = questoes[indiceAlvo];
    try {
      await atualizarQuestao(questao.id, avaliacaoId, {
        enunciado: questao.enunciado, competencia: questao.competencia, peso: questao.peso, ordem: alvo.ordem,
      });
      await atualizarQuestao(alvo.id, avaliacaoId, {
        enunciado: alvo.enunciado, competencia: alvo.competencia, peso: alvo.peso, ordem: questao.ordem,
      });
    } catch (falha) {
      setErroLocal(falha.message || 'Não foi possível reordenar as questões.');
    }
  };

  return (
    <LayoutApp
      titulo="Questões"
      subtitulo={avaliacao.titulo}
      podeVoltar
      acaoDireita={{ icone: 'add', aoPressionar: abrirNovo }}
    >
      {questoes.length === 0 ? (
        <EstadoVazio
          icone="list-outline"
          titulo="Nenhuma questão cadastrada"
          mensagem="Adicione as questões para poder lançar o desempenho por item."
          acao={{ titulo: 'Adicionar questão', icone: 'add', aoPressionar: abrirNovo }}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {questoes.map((q, i) => (
            <EntradaAnimada key={q.id} indice={i}>
              <View style={e.cartao}>
                <View style={e.setas}>
                  <TouchableOpacity onPress={() => mover(q, -1)} disabled={i === 0} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                    <Ionicons name="chevron-up" size={18} color={i === 0 ? Cores.bordaSuave : Cores.textoClaro} />
                  </TouchableOpacity>
                  <Text style={e.numero}>{String(i + 1).padStart(2, '0')}</Text>
                  <TouchableOpacity onPress={() => mover(q, 1)} disabled={i === questoes.length - 1} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                    <Ionicons name="chevron-down" size={18} color={i === questoes.length - 1 ? Cores.bordaSuave : Cores.textoClaro} />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={{ flex: 1 }} onPress={() => abrirEdicao(q)}>
                  <Text style={e.enunciado} numberOfLines={2}>{q.enunciado}</Text>
                  <Text style={e.meta}>{q.competencia || 'Sem competência'} · peso {q.peso}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setParaExcluir(q.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                </TouchableOpacity>
              </View>
            </EntradaAnimada>
          ))}
        </View>
      )}

      <ModalFormulario
        visivel={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editandoId ? 'Editar questão' : 'Nova questão'}
      >
        <Campo rotulo="Enunciado" valor={form.enunciado} aoMudar={definir('enunciado')} placeholder="Escreva a pergunta..." multiline />
        <Campo rotulo="Competência (opcional)" valor={form.competencia} aoMudar={definir('competencia')} placeholder="Ex: Interpretação de texto" />
        <Campo rotulo="Peso" valor={form.peso} aoMudar={definir('peso')} tipoTeclado="decimal-pad" placeholder="1" />

        {erroLocal ? <Text style={e.erro}>{erroLocal}</Text> : null}

        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoId ? 'Salvar' : 'Adicionar'} aoPressionar={salvar} carregando={salvando} variante="sucesso" style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir esta questão?"
        aoConfirmar={confirmarExcluir}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14, textAlign: 'center' },
  cartao: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(2),
  },
  setas: { alignItems: 'center', gap: 2 },
  numero: { fontSize: 12, fontWeight: '800', color: Cores.textoClaro },
  enunciado: { fontSize: 14, fontWeight: '700', color: Cores.texto },
  meta: { fontSize: 12, color: Cores.textoClaro, marginTop: 3 },
  erro: { color: Cores.coral, fontSize: 12, marginBottom: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
