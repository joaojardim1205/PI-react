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
    adicionarAvaliacao, atualizarAvaliacao, removerAvaliacao,
    buscarConteudosPorTurma, adicionarConteudo, atualizarConteudo, removerConteudo,
    recarregarDados,
  } = useDados();

  const turma = buscarTurmaPorId(turmaId);

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoAvaliacaoId, setEditandoAvaliacaoId] = useState(null);
  const [form, setForm] = useState({ titulo: '', tipo: tiposAvaliacao[0]?.id || '' });
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erro, setErro] = useState('');

  const [modalConteudoAberto, setModalConteudoAberto] = useState(false);
  const [editandoConteudoId, setEditandoConteudoId] = useState(null);
  const [formConteudo, setFormConteudo] = useState({ titulo: '', descricao: '', link: '' });
  const [conteudoParaExcluir, setConteudoParaExcluir] = useState(null);
  const [erroConteudo, setErroConteudo] = useState('');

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
  const conteudosTurma = buscarConteudosPorTurma(turmaId);
  const tipoSelecionado = buscarTipoPorId(form.tipo) || tiposAvaliacao[0];

  const abrirNovaAvaliacao = () => {
    setEditandoAvaliacaoId(null);
    setForm({ titulo: '', tipo: tiposAvaliacao[0]?.id || '' });
    setErro('');
    setModalAberto(true);
  };

  const abrirEdicaoAvaliacao = (a) => {
    setEditandoAvaliacaoId(a.id);
    setForm({ titulo: a.titulo, tipo: a.tipo });
    setErro('');
    setModalAberto(true);
  };

  const salvarAvaliacao = async () => {
    if (!form.titulo.trim()) { setErro('Informe o título da avaliação.'); return; }
    if (!form.tipo) { setErro('Selecione um tipo de avaliação.'); return; }
    try {
      setErro('');
      const tipo = buscarTipoPorId(form.tipo);
      if (editandoAvaliacaoId) {
        const atual = buscarAvaliacoesPorTurma(turmaId).find((item) => item.id === editandoAvaliacaoId);
        await atualizarAvaliacao(editandoAvaliacaoId, {
          titulo: form.titulo.trim(),
          tipo: form.tipo,
          data: atual?.data,
          trimestre: atual?.trimestre,
          peso: atual?.peso,
          publicada: atual?.publicada,
          descricao: atual?.descricao,
        });
      } else {
        await adicionarAvaliacao({
          titulo: form.titulo.trim(),
          tipo: form.tipo,
          turmaId,
          disciplina: 'Geral',
          modo: tipo?.modo || 'quantitativo',
        });
      }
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

  const abrirNovoConteudo = () => {
    setEditandoConteudoId(null);
    setFormConteudo({ titulo: '', descricao: '', link: '' });
    setErroConteudo('');
    setModalConteudoAberto(true);
  };

  const abrirEdicaoConteudo = (c) => {
    setEditandoConteudoId(c.id);
    setFormConteudo({ titulo: c.titulo, descricao: c.descricao, link: c.link });
    setErroConteudo('');
    setModalConteudoAberto(true);
  };

  const salvarConteudo = async () => {
    if (!formConteudo.titulo.trim()) { setErroConteudo('Informe o título do conteúdo.'); return; }
    try {
      setErroConteudo('');
      if (editandoConteudoId) {
        await atualizarConteudo(editandoConteudoId, {
          titulo: formConteudo.titulo.trim(),
          descricao: formConteudo.descricao.trim(),
          link: formConteudo.link.trim(),
        });
      } else {
        await adicionarConteudo({
          turmaId,
          titulo: formConteudo.titulo.trim(),
          descricao: formConteudo.descricao.trim(),
          link: formConteudo.link.trim(),
        });
      }
      setFormConteudo({ titulo: '', descricao: '', link: '' });
      setModalConteudoAberto(false);
    } catch (falha) {
      setErroConteudo(falha.message || 'Não foi possível salvar o conteúdo.');
    }
  };

  const confirmarExcluirConteudo = async () => {
    try {
      await removerConteudo(conteudoParaExcluir);
      setConteudoParaExcluir(null);
    } catch (falha) {
      setErroConteudo(falha.message || 'Não foi possível excluir o conteúdo.');
      setConteudoParaExcluir(null);
    }
  };

  return (
    <LayoutApp
      titulo={turma.nome}
      subtitulo={`${instituicao?.nome || ''} · ${turma.serie}`}
      podeVoltar
      acaoDireita={{ icone: 'add', aoPressionar: abrirNovaAvaliacao }}
      aoAtualizar={recarregarDados}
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
          <Botao titulo="Nova avaliação" icone="add" aoPressionar={abrirNovaAvaliacao} style={{ marginTop: 14 }} />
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
                    <View style={e.acoesAvaliacao}>
                      <TouchableOpacity
                        onPress={() => router.navigate(`/professor/questoes-avaliacao/${a.id}`)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="list-outline" size={20} color={Cores.textoClaro} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => abrirEdicaoAvaliacao(a)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setParaExcluir(a.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                      </TouchableOpacity>
                    </View>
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

      {/* CONTEÚDOS */}
      <View style={[e.linhaSecao, { marginTop: 28 }]}>
        <Text style={e.secaoTitulo}>📎 Conteúdos ({conteudosTurma.length})</Text>
      </View>

      {conteudosTurma.length === 0 ? (
        <View style={e.cartaoVazio}>
          <Text style={e.vazioTexto}>Nenhum conteúdo publicado ainda.</Text>
          <Botao titulo="Novo conteúdo" icone="add" aoPressionar={abrirNovoConteudo} style={{ marginTop: 14 }} />
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {conteudosTurma.map((c, i) => (
            <EntradaAnimada key={c.id} indice={i}>
              <LinhaLista
                iconeAvatar="document-attach-outline"
                corAvatar={Cores.roxo}
                titulo={c.titulo}
                subtitulo={c.descricao || c.link || 'Sem descrição.'}
                mostrarSeta={false}
                aoPressionar={() => abrirEdicaoConteudo(c)}
                direita={
                  <View style={e.acoesAvaliacao}>
                    <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                    <TouchableOpacity
                      onPress={() => setConteudoParaExcluir(c.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                    </TouchableOpacity>
                  </View>
                }
              />
            </EntradaAnimada>
          ))}
          <Botao titulo="Novo conteúdo" icone="add" variante="contorno" aoPressionar={abrirNovoConteudo} style={{ marginTop: 4 }} />
        </View>
      )}

      {/* MODAL NOVA AVALIAÇÃO */}
      <ModalFormulario visivel={modalAberto} aoFechar={() => setModalAberto(false)} titulo={editandoAvaliacaoId ? 'Editar Avaliação' : 'Nova Avaliação'}>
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

      {/* MODAL NOVO CONTEÚDO */}
      <ModalFormulario
        visivel={modalConteudoAberto}
        aoFechar={() => setModalConteudoAberto(false)}
        titulo={editandoConteudoId ? 'Editar conteúdo' : 'Novo conteúdo para a turma'}
      >
        <Campo
          rotulo="Título"
          valor={formConteudo.titulo}
          aoMudar={(v) => setFormConteudo((p) => ({ ...p, titulo: v }))}
          placeholder="Ex: Lista de exercícios — Frações"
        />
        <Campo
          rotulo="Descrição"
          valor={formConteudo.descricao}
          aoMudar={(v) => setFormConteudo((p) => ({ ...p, descricao: v }))}
          placeholder="Do que se trata este conteúdo?"
        />
        <Campo
          rotulo="Link (opcional)"
          valor={formConteudo.link}
          aoMudar={(v) => setFormConteudo((p) => ({ ...p, link: v }))}
          placeholder="https://..."
        />

        {erroConteudo ? <Text style={e.erro}>{erroConteudo}</Text> : null}
        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalConteudoAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoConteudoId ? 'Salvar' : 'Publicar'} aoPressionar={salvarConteudo} cor={Cores.roxo} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!conteudoParaExcluir}
        mensagem="Quer mesmo excluir este conteúdo?"
        aoConfirmar={confirmarExcluirConteudo}
        aoCancelar={() => setConteudoParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  linhaSecao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  acoesAvaliacao: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 6 },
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
