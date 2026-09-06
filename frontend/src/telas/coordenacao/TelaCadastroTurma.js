import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useToast } from '../../contextos/ContextoToast';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import EstadoVazio from '../../componentes/EstadoVazio';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

const formVazio = { nome: '', serie: '', anoLetivo: String(new Date().getFullYear()), periodo: '', disciplinaId: '', professorId: '' };

/**
 * Tela da Coordenação para montar a grade de turmas: nome, série, ano letivo,
 * período, disciplina e professor responsável. Excluir desativa a turma
 * (exclusão lógica no back-end) em vez de apagar o histórico.
 */
export default function TelaCadastroTurma() {
  const {
    turmas, disciplinas, professores, buscarDisciplinaPorId,
    adicionarTurma, atualizarTurma, removerTurma, recarregarDados,
  } = useDados();
  const { mostrarToast } = useToast();

  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(formVazio);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erroLocal, setErroLocal] = useState('');
  const [salvando, setSalvando] = useState(false);

  const lista = useMemo(() => {
    const base = turmas.filter((t) => t.ativa !== false);
    if (!busca.trim()) return base;
    const q = busca.trim().toLowerCase();
    return base.filter((t) => t.nome.toLowerCase().includes(q) || (t.serie || '').toLowerCase().includes(q));
  }, [turmas, busca]);

  const definir = (chave) => (valor) => setForm((p) => ({ ...p, [chave]: valor }));

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(formVazio);
    setErroLocal('');
    setModalAberto(true);
  };

  const abrirEdicao = (turma) => {
    setEditandoId(turma.id);
    setForm({
      nome: turma.nome,
      serie: turma.serie || '',
      anoLetivo: turma.anoLetivo ? String(turma.anoLetivo) : String(new Date().getFullYear()),
      periodo: turma.periodo || '',
      disciplinaId: turma.disciplinaId || '',
      professorId: turma.professorId || '',
    });
    setErroLocal('');
    setModalAberto(true);
  };

  const salvar = async () => {
    if (!form.nome.trim()) { setErroLocal('Dê um nome à turma.'); return; }
    setSalvando(true);
    try {
      setErroLocal('');
      if (editandoId) {
        await atualizarTurma(editandoId, form);
        mostrarToast('Turma atualizada.');
      } else {
        await adicionarTurma(form);
        mostrarToast('Turma criada.');
      }
      setModalAberto(false);
      setForm(formVazio);
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível salvar a turma.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <LayoutApp
      titulo="Turmas"
      subtitulo="Monte a grade: série, disciplina e professor responsável."
      acaoDireita={{ icone: 'add', aoPressionar: abrirNovo }}
      aoAtualizar={recarregarDados}
    >
      <Campo valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por nome ou série" />

      {lista.length === 0 ? (
        <EstadoVazio
          icone="easel-outline"
          titulo="Nenhuma turma encontrada"
          mensagem={busca ? 'Tente outro termo de busca.' : 'Crie a primeira turma da instituição.'}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {lista.map((t, i) => {
            const disciplina = buscarDisciplinaPorId(t.disciplinaId);
            const professor = professores.find((p) => p.id === t.professorId);
            return (
              <EntradaAnimada key={t.id} indice={i}>
                <LinhaLista
                  iconeAvatar="easel-outline"
                  corAvatar={Cores.coral}
                  titulo={t.nome}
                  subtitulo={`${disciplina?.nome || 'Sem disciplina'} · ${professor?.nome || 'Sem professor'} · ${t.periodo || t.serie || ''}`}
                  mostrarSeta={false}
                  aoPressionar={() => abrirEdicao(t)}
                  direita={
                    <View style={e.acoesLinha}>
                      <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                      <TouchableOpacity
                        onPress={() => setParaExcluir(t.id)}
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

      <ModalFormulario
        visivel={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editandoId ? 'Editar turma' : 'Nova turma'}
      >
        <Campo rotulo="Nome da turma" valor={form.nome} aoMudar={definir('nome')} placeholder="Ex: 9º Ano A" />
        <Campo rotulo="Série" valor={form.serie} aoMudar={definir('serie')} placeholder="Ex: 9º Ano" />
        <Campo rotulo="Ano letivo" valor={form.anoLetivo} aoMudar={definir('anoLetivo')} placeholder="2026" tipoTeclado="number-pad" />
        <Campo rotulo="Período" valor={form.periodo} aoMudar={definir('periodo')} placeholder="Manhã, Tarde..." />

        <Text style={e.rotulo}>Disciplina</Text>
        <View style={e.chipsLinha}>
          {disciplinas.map((d) => (
            <TouchableOpacity
              key={d.id}
              style={[e.chip, form.disciplinaId === d.id && e.chipAtivo]}
              onPress={() => definir('disciplinaId')(d.id)}
              activeOpacity={0.75}
            >
              <Text style={[e.chipTexto, form.disciplinaId === d.id && { color: Cores.branco }]}>{d.nome}</Text>
            </TouchableOpacity>
          ))}
          {disciplinas.length === 0 && <Text style={e.avisoVazio}>Cadastre disciplinas primeiro.</Text>}
        </View>

        <Text style={e.rotulo}>Professor responsável</Text>
        <View style={e.chipsLinha}>
          {professores.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[e.chip, form.professorId === p.id && e.chipAtivo]}
              onPress={() => definir('professorId')(p.id)}
              activeOpacity={0.75}
            >
              <Text style={[e.chipTexto, form.professorId === p.id && { color: Cores.branco }]}>{p.nome}</Text>
            </TouchableOpacity>
          ))}
          {professores.length === 0 && <Text style={e.avisoVazio}>Cadastre professores primeiro.</Text>}
        </View>

        {erroLocal ? <Text style={e.erro}>{erroLocal}</Text> : null}

        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoId ? 'Salvar' : 'Criar'} aoPressionar={salvar} carregando={salvando} variante="sucesso" style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo desativar esta turma? O histórico é mantido."
        aoConfirmar={async () => {
          try {
            await removerTurma(paraExcluir);
            mostrarToast('Turma desativada.');
          } catch (erro) {
            mostrarToast(erro.message || 'Não foi possível desativar a turma.', 'erro');
          } finally {
            setParaExcluir(null);
          }
        }}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  acoesLinha: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 6 },
  rotulo: { fontSize: 12, fontWeight: '700', color: Cores.texto, marginBottom: 8, marginTop: 2 },
  chipsLinha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8,
    borderWidth: 1.5, borderColor: Cores.bordaSuave,
  },
  chipAtivo: { backgroundColor: Cores.primaria, borderColor: Cores.primaria },
  chipTexto: { fontSize: 13, fontWeight: '700', color: Cores.primaria },
  avisoVazio: { fontSize: 12, color: Cores.textoClaro, fontStyle: 'italic' },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 10 },
});
