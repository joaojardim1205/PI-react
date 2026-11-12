import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { Cores, Espaco, Raio } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useToast } from '../../contextos/ContextoToast';
import { formatarNota } from '../../util/desempenho';
import Tela from '../../componentes/Tela';
import Cartao from '../../componentes/Cartao';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import EstadoVazio from '../../componentes/EstadoVazio';
import ModalFormulario from '../../componentes/ModalFormulario';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

/**
 * Questões de uma avaliação. Com questões cadastradas, o lançamento de nota
 * vira "certo/errado" por questão e a nota é calculada automaticamente.
 */
export default function TelaQuestoesAvaliacao() {
  const { avaliacaoId } = useLocalSearchParams();
  const { mostrarToast } = useToast();
  const {
    buscarAvaliacaoPorId, adicionarQuestao, atualizarQuestao, removerQuestao,
  } = useDados();
  const [form, setForm] = useState(null); // null fechado; { id?, enunciado, competencia, peso }
  const [salvando, setSalvando] = useState(false);
  const [excluir, setExcluir] = useState(null);
  const [movendo, setMovendo] = useState(false);

  const avaliacao = buscarAvaliacaoPorId(avaliacaoId);
  if (!avaliacao) {
    return <Tela titulo="Questões" podeVoltar><EstadoVazio icone="alert-circle-outline" titulo="Avaliação não encontrada" /></Tela>;
  }
  const questoes = avaliacao.questoes;

  const salvar = async () => {
    const peso = Number(String(form.peso || '1').replace(',', '.'));
    if (!form.enunciado.trim()) { mostrarToast('Escreva o enunciado da questão.', 'erro'); return; }
    if (!Number.isFinite(peso) || peso <= 0) { mostrarToast('Peso inválido.', 'erro'); return; }
    setSalvando(true);
    try {
      const dados = { enunciado: form.enunciado.trim(), competencia: form.competencia.trim(), peso };
      if (form.id) {
        await atualizarQuestao(form.id, avaliacao.id, { ...dados, ordem: form.ordem });
        setForm(null);
      } else {
        const ordem = (questoes[questoes.length - 1]?.ordem || 0) + 1;
        await adicionarQuestao({ avaliacaoId: avaliacao.id, ...dados, ordem });
        // Mantém a folha aberta para cadastrar a próxima questão em sequência.
        setForm({ enunciado: '', competencia: form.competencia, peso: form.peso });
      }
      mostrarToast(form.id ? 'Questão atualizada.' : `Questão ${questoes.length + 1} adicionada.`);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível salvar.', 'erro');
    } finally {
      setSalvando(false);
    }
  };

  // Troca a ordem com a vizinha (as duas são gravadas).
  const mover = async (indice, direcao) => {
    const a = questoes[indice];
    const b = questoes[indice + direcao];
    if (!b || movendo) return;
    setMovendo(true);
    try {
      const ordemA = a.ordem === b.ordem ? indice + 1 : a.ordem;
      const ordemB = a.ordem === b.ordem ? indice + 1 + direcao : b.ordem;
      await atualizarQuestao(a.id, avaliacao.id, { ...a, ordem: ordemB });
      await atualizarQuestao(b.id, avaliacao.id, { ...b, ordem: ordemA });
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível reordenar.', 'erro');
    } finally {
      setMovendo(false);
    }
  };

  const pesoTotal = questoes.reduce((s, q) => s + Number(q.peso || 1), 0);

  return (
    <Tela
      titulo="Questões"
      subtitulo={`${avaliacao.titulo} · ${questoes.length} questão(ões)`}
      podeVoltar
      acoes={[{ icone: 'add', rotulo: 'Nova questão', aoPressionar: () => setForm({ enunciado: '', competencia: '', peso: '1' }) }]}
    >
      {questoes.length === 0 ? (
        <EstadoVazio
          icone="list-outline"
          titulo="Nenhuma questão"
          mensagem="Cadastre as questões para corrigir marcando certo/errado — a nota é calculada sozinha."
          acao={{ titulo: 'Adicionar questão', icone: 'add', aoPressionar: () => setForm({ enunciado: '', competencia: '', peso: '1' }) }}
        />
      ) : questoes.map((q, i) => (
        <Cartao key={q.id} style={e.questao} aoPressionar={() => setForm({ ...q, peso: formatarNota(q.peso) })} acessivel={`Questão ${i + 1}`}>
          <View style={e.numero}><Text style={e.numeroTexto}>{i + 1}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={e.enunciado} numberOfLines={3}>{q.enunciado}</Text>
            <Text style={e.meta}>{[q.competencia, Number(q.peso) !== 1 ? `peso ${formatarNota(q.peso)}` : null].filter(Boolean).join(' · ') || 'Toque para editar'}</Text>
          </View>
          <View style={e.setas}>
            <Pressable onPress={() => mover(i, -1)} disabled={i === 0} hitSlop={6} accessibilityLabel="Mover para cima">
              <Ionicons name="chevron-up" size={22} color={i === 0 ? Cores.borda : Cores.textoClaro} />
            </Pressable>
            <Pressable onPress={() => mover(i, 1)} disabled={i === questoes.length - 1} hitSlop={6} accessibilityLabel="Mover para baixo">
              <Ionicons name="chevron-down" size={22} color={i === questoes.length - 1 ? Cores.borda : Cores.textoClaro} />
            </Pressable>
          </View>
        </Cartao>
      ))}
      {questoes.length ? <Text style={e.legenda}>Soma dos pesos: {formatarNota(pesoTotal)}</Text> : null}

      <ModalFormulario
        visivel={Boolean(form)}
        aoFechar={() => setForm(null)}
        titulo={form?.id ? 'Editar questão' : `Questão ${questoes.length + 1}`}
        rodape={(
          <View style={{ gap: Espaco.xs }}>
            <Botao titulo={form?.id ? 'Salvar' : 'Adicionar e continuar'} icone="checkmark" carregando={salvando} aoPressionar={salvar} />
            {form?.id ? <Botao titulo="Excluir questão" icone="trash-outline" variante="fantasma" cor={Cores.perigo} aoPressionar={() => { setExcluir(form); setForm(null); }} /> : null}
          </View>
        )}
      >
        {form ? (
          <>
            <Campo rotulo="Enunciado *" valor={form.enunciado} aoMudar={(v) => setForm((f) => ({ ...f, enunciado: v }))} placeholder="O que a questão pede" multiline />
            <Campo rotulo="Competência / habilidade" valor={form.competencia} aoMudar={(v) => setForm((f) => ({ ...f, competencia: v }))} placeholder="Ex.: EF09MA01 · Interpretação" />
            <Campo rotulo="Peso" valor={form.peso} aoMudar={(v) => setForm((f) => ({ ...f, peso: v }))} tipoTeclado="decimal-pad" />
          </>
        ) : null}
      </ModalFormulario>

      <PopupConfirmacao
        visivel={Boolean(excluir)}
        titulo="Excluir questão?"
        mensagem="As marcações de certo/errado desta questão também serão apagadas."
        textoConfirmar="Excluir"
        perigo
        aoCancelar={() => setExcluir(null)}
        aoConfirmar={async () => {
          try { await removerQuestao(excluir.id, avaliacao.id); mostrarToast('Questão excluída.'); } catch (erro) { mostrarToast(erro.message, 'erro'); }
          setExcluir(null);
        }}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  questao: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md, paddingVertical: Espaco.md },
  numero: { width: 34, height: 34, borderRadius: 17, backgroundColor: Cores.primariaSuave, alignItems: 'center', justifyContent: 'center' },
  numeroTexto: { fontSize: 15, fontWeight: '800', color: Cores.primaria },
  enunciado: { fontSize: 15, color: Cores.texto, lineHeight: 21 },
  meta: { fontSize: 12, color: Cores.textoFraco, marginTop: 4 },
  setas: { alignItems: 'center', gap: 2, borderRadius: Raio.sm },
  legenda: { fontSize: 12, color: Cores.textoFraco, textAlign: 'center' },
});
