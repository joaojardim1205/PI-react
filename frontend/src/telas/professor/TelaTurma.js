import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores, sombra } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import PressavelAnimado from '../../componentes/PressavelAnimado';
import { iniciaisDe } from '../../componentes/Avatar';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

/**
 * Página da turma.
 * Mostra as avaliações (com tipos personalizáveis) e a lista de alunos.
 */
export default function TelaTurma() {
  const router = useRouter();
  const { turmaId } = useLocalSearchParams();
  const {
    buscarTurmaPorId, buscarAlunosPorTurma, buscarAvaliacoesPorTurma,
    buscarInstituicaoPorId, buscarTipoPorId, tiposAvaliacao,
    adicionarAvaliacao, removerAvaliacao,
  } = useDados();

  const turma = buscarTurmaPorId(turmaId);

  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState({ titulo: '', tipo: tiposAvaliacao[0]?.id || '' });
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erro, setErro] = useState('');

  if (!turma) {
    return (
      <LayoutApp titulo="Turma" podeVoltar>
        <View style={e.vazio}>
          <Ionicons name="alert-circle-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Turma não encontrada.</Text>
        </View>
      </LayoutApp>
    );
  }

  const instituicao = buscarInstituicaoPorId(turma.instituicaoId);
  const alunos = buscarAlunosPorTurma(turmaId);
  const avals = buscarAvaliacoesPorTurma(turmaId);
  const tipoSelecionado = buscarTipoPorId(form.tipo) || tiposAvaliacao[0];

  const salvarAvaliacao = async () => {
    if (!form.titulo.trim()) { setErro('Informe o título da avaliação.'); return; }
    if (!form.tipo) { setErro('Selecione um tipo de avaliação.'); return; }
    try {
      setErro('');
      const tipo = buscarTipoPorId(form.tipo);
      await adicionarAvaliacao({
        titulo: form.titulo.trim(),
        tipo: form.tipo,
        turmaId,
        disciplina: 'Geral',
        modo: tipo?.modo || 'quantitativo',
      });
      setForm({ titulo: '', tipo: tiposAvaliacao[0]?.id || '' });
      setModalAberto(false);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível salvar a avaliação.');
    }
  };

  const confirmarExcluir = async () => {
    try {
      await removerAvaliacao(paraExcluir);
      setParaExcluir(null);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível excluir a avaliação.');
      setParaExcluir(null);
    }
  };

  return (
    <LayoutApp
      titulo={turma.nome}
      subtitulo={`${instituicao?.nome || ''} · ${turma.serie}`}
      podeVoltar
      acaoDireita={{ icone: 'add', aoPressionar: () => setModalAberto(true) }}
    >
      {/* AVALIAÇÕES */}
      <View style={e.linhaSecao}>
        <Text style={e.secaoTitulo}>📝 Avaliações ({avals.length})</Text>
        <TouchableOpacity onPress={() => router.navigate('/professor/tipos-avaliacao')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={e.linkSecao}>Tipos ⚙</Text>
        </TouchableOpacity>
      </View>

      {avals.length === 0 ? (
        <View style={e.cartaoVazio}>
          <Text style={e.vazioTexto}>Nenhuma avaliação cadastrada ainda.</Text>
          <Botao titulo="Nova avaliação" icone="add" aoPressionar={() => setModalAberto(true)} style={{ marginTop: 14 }} />
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {avals.map((a, i) => {
            const tipo = buscarTipoPorId(a.tipo);
            return (
              <EntradaAnimada key={a.id} indice={i}>
                <LinhaLista
                  iconeAvatar={tipo?.icone || 'document-text-outline'}
                  corAvatar={tipo?.cor || Cores.azul}
                  titulo={a.titulo}
                  subtitulo={`${tipo?.nome || 'Avaliação'} · ${a.questoes?.length ?? 0} questões · ${a.data}`}
                  aoPressionar={() => router.navigate(`/professor/notas-avaliacao/${a.id}`)}
                  mostrarSeta={false}
                  direita={
                    <TouchableOpacity
                      onPress={() => setParaExcluir(a.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={{ paddingHorizontal: 6 }}
                    >
                      <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                    </TouchableOpacity>
                  }
                />
              </EntradaAnimada>
            );
          })}
        </View>
      )}

      {/* ALUNOS */}
      <Text style={[e.secaoTitulo, { marginTop: 28, marginBottom: 12 }]}>👥 Alunos ({alunos.length})</Text>
      {alunos.length === 0 ? (
        <View style={e.cartaoVazio}>
          <Text style={e.vazioTexto}>Nenhum aluno matriculado.</Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {alunos.map((al, i) => (
            <EntradaAnimada key={al.id} indice={i}>
              <LinhaLista
                iniciais={iniciaisDe(al.nome)}
                corAvatar={Cores.verde}
                titulo={al.nome}
                subtitulo={`Matrícula: ${al.matricula}`}
                aoPressionar={() => router.navigate(`/professor/perfil-aluno/${al.id}`)}
              />
            </EntradaAnimada>
          ))}
        </View>
      )}

      {/* MODAL NOVA AVALIAÇÃO */}
      <ModalFormulario visivel={modalAberto} aoFechar={() => setModalAberto(false)} titulo="Nova Avaliação">
        <Campo rotulo="Título" valor={form.titulo} aoMudar={(v) => setForm(p => ({ ...p, titulo: v }))} placeholder="Ex: Prova — substantivos" />

        <View style={e.linhaTipoRotulo}>
          <Text style={e.rotuloTipo}>Tipo de avaliação</Text>
          <TouchableOpacity onPress={() => { setModalAberto(false); router.navigate('/professor/tipos-avaliacao'); }}>
            <Text style={e.gerenciarLink}>+ Criar tipo</Text>
          </TouchableOpacity>
        </View>

        <View style={e.tiposGrade}>
          {tiposAvaliacao.map((t) => {
            const ativo = form.tipo === t.id;
            return (
              <PressavelAnimado
                key={t.id}
                style={[e.tipoBotao, ativo && { backgroundColor: t.cor, borderColor: t.cor }]}
                onPress={() => setForm(p => ({ ...p, tipo: t.id }))}
                escala={0.95}
              >
                <Ionicons name={t.icone} size={18} color={ativo ? Cores.branco : t.cor} />
                <Text style={[e.tipoTexto, { color: ativo ? Cores.branco : Cores.texto }]}>{t.nome}</Text>
              </PressavelAnimado>
            );
          })}
        </View>

        {tipoSelecionado ? (
          <Text style={e.dicaTipo}>
            <Ionicons name="information-circle-outline" size={12} color={Cores.textoClaro} />{' '}
            {tipoSelecionado.modo === 'quantitativo' ? 'Avaliação por nota numérica.'
              : tipoSelecionado.modo === 'qualitativo' ? 'Avaliação por menção qualitativa.'
              : 'Avaliação por nota e menção.'}
          </Text>
        ) : null}

        {erro ? <Text style={e.erro}>{erro}</Text> : null}
        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo="Salvar" aoPressionar={salvarAvaliacao} cor={tipoSelecionado?.cor} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir?"
        aoConfirmar={confirmarExcluir}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  linhaSecao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  secaoTitulo: { fontSize: 17, fontWeight: '800', color: Cores.primaria },
  linkSecao: { fontSize: 13, fontWeight: '700', color: Cores.azul },
  cartaoVazio: {
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 22, alignItems: 'center',
    borderWidth: 1, borderColor: Cores.bordaSuave,
  },
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, fontSize: 14, textAlign: 'center' },
  linhaTipoRotulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: 8 },
  rotuloTipo: { fontSize: 12, fontWeight: '700', color: Cores.texto },
  gerenciarLink: { fontSize: 12, fontWeight: '700', color: Cores.azul },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  tiposGrade: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  tipoBotao: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10,
    borderWidth: 1.5, borderColor: Cores.bordaSuave, backgroundColor: Cores.fundo,
  },
  tipoTexto: { fontSize: 13, fontWeight: '700' },
  dicaTipo: { fontSize: 12, color: Cores.textoClaro, marginBottom: 12, lineHeight: 17 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
