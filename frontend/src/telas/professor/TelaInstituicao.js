import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useToast } from '../../contextos/ContextoToast';
import LayoutApp from '../../componentes/LayoutApp';
import CartaoEntidade from '../../componentes/CartaoEntidade';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import EstadoVazio from '../../componentes/EstadoVazio';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';

const FORM_VAZIO = { nome: '', serie: 'Ensino Médio' };

/**
 * Página da instituição: mostra as turmas vinculadas, com criação e edição.
 */
export default function TelaInstituicao() {
  const router = useRouter();
  const { instituicaoId } = useLocalSearchParams();
  const {
    buscarInstituicaoPorId, buscarTurmasPorInstituicao, buscarAlunosPorTurma,
    adicionarTurma, atualizarTurma, recarregarDados,
  } = useDados();
  const { mostrarToast } = useToast();

  const instituicao = buscarInstituicaoPorId(instituicaoId);
  const minhasTurmas = buscarTurmasPorInstituicao(instituicaoId);

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setErro('');
    setModalAberto(true);
  };

  const abrirEdicao = (turma) => {
    setEditandoId(turma.id);
    setForm({ nome: turma.nome, serie: turma.serie });
    setErro('');
    setModalAberto(true);
  };

  const salvarTurma = async () => {
    if (!form.nome.trim()) { setErro('Informe o nome da turma.'); return; }
    setSalvando(true);
    try {
      setErro('');
      if (editandoId) {
        await atualizarTurma(editandoId, { nome: form.nome.trim(), serie: form.serie || 'Ensino Médio' });
        mostrarToast('Turma atualizada.');
      } else {
        await adicionarTurma({ nome: form.nome.trim(), serie: form.serie || 'Ensino Médio', instituicaoId });
        mostrarToast('Turma criada.');
      }
      setForm(FORM_VAZIO);
      setModalAberto(false);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível salvar a turma.');
    } finally {
      setSalvando(false);
    }
  };

  if (!instituicao) {
    return (
      <LayoutApp titulo="Instituição" podeVoltar>
        <EstadoVazio icone="alert-circle-outline" titulo="Instituição não encontrada" />
      </LayoutApp>
    );
  }

  return (
    <LayoutApp
      titulo={instituicao.nome}
      subtitulo={instituicao.endereco || 'Selecione uma turma'}
      podeVoltar
      acaoDireita={{ icone: 'add', aoPressionar: abrirNovo }}
      aoAtualizar={recarregarDados}
    >
      {minhasTurmas.length === 0 ? (
        <EstadoVazio
          icone="folder-open-outline"
          titulo="Nenhuma turma cadastrada"
          mensagem="Crie a primeira turma desta instituição."
          acao={{ titulo: 'Adicionar Turma', icone: 'add', aoPressionar: abrirNovo }}
        />
      ) : (
        <View style={e.grade}>
          {minhasTurmas.map((t, i) => (
            <EntradaAnimada key={t.id} indice={i} style={e.coluna}>
              <CartaoEntidade
                icone="people-outline"
                titulo={t.nome}
                subtitulo={`${t.serie} · ${buscarAlunosPorTurma(t.id).length} alunos`}
                corBorda={Cores.azul}
                emblema={buscarAlunosPorTurma(t.id).length}
                aoPressionar={() => router.navigate(`/professor/turma/${t.id}`)}
                aoEditar={() => abrirEdicao(t)}
              />
            </EntradaAnimada>
          ))}
          <EntradaAnimada indice={minhasTurmas.length} style={e.coluna}>
            <CartaoEntidade ehAdicionar titulo="Adicionar Turma" subtitulo="Nova turma" aoPressionar={abrirNovo} />
          </EntradaAnimada>
        </View>
      )}

      <ModalFormulario
        visivel={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editandoId ? 'Editar Turma' : 'Nova Turma'}
      >
        <Campo rotulo="Nome da Turma" valor={form.nome} aoMudar={(v) => setForm(p => ({ ...p, nome: v }))} placeholder="Ex: 2º AM" />
        <Campo rotulo="Série" valor={form.serie} aoMudar={(v) => setForm(p => ({ ...p, serie: v }))} placeholder="Ex: Ensino Médio" />
        {erro ? <Text style={e.erro}>{erro}</Text> : null}
        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoId ? 'Salvar' : 'Criar'} aoPressionar={salvarTurma} carregando={salvando} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  coluna: { width: '50%', padding: 6 },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
