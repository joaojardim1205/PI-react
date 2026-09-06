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
import { iniciaisDe } from '../../componentes/Avatar';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

const formVazio = { nome: '', descricao: '' };

/**
 * Tela da Coordenação para cadastrar, editar e listar disciplinas da instituição.
 * As turmas selecionam uma disciplina a partir desta lista.
 */
export default function TelaCadastroDisciplina() {
  const { disciplinas, buscarTurmasPorInstituicao, adicionarDisciplina, atualizarDisciplina, removerDisciplina, recarregarDados } = useDados();
  const { mostrarToast } = useToast();

  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(formVazio);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erroLocal, setErroLocal] = useState('');
  const [salvando, setSalvando] = useState(false);

  const lista = useMemo(() => {
    if (!busca.trim()) return disciplinas;
    const q = busca.trim().toLowerCase();
    return disciplinas.filter((d) => d.nome.toLowerCase().includes(q));
  }, [disciplinas, busca]);

  const definir = (chave) => (valor) => setForm((p) => ({ ...p, [chave]: valor }));

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(formVazio);
    setErroLocal('');
    setModalAberto(true);
  };

  const abrirEdicao = (disciplina) => {
    setEditandoId(disciplina.id);
    setForm({ nome: disciplina.nome, descricao: disciplina.descricao });
    setErroLocal('');
    setModalAberto(true);
  };

  const salvar = async () => {
    if (!form.nome.trim()) { setErroLocal('Dê um nome à disciplina.'); return; }
    setSalvando(true);
    try {
      setErroLocal('');
      if (editandoId) {
        await atualizarDisciplina(editandoId, form);
        mostrarToast('Disciplina atualizada.');
      } else {
        await adicionarDisciplina(form);
        mostrarToast('Disciplina cadastrada.');
      }
      setModalAberto(false);
      setForm(formVazio);
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível salvar a disciplina.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <LayoutApp
      titulo="Disciplinas"
      subtitulo="Organize as disciplinas oferecidas pela instituição."
      acaoDireita={{ icone: 'add', aoPressionar: abrirNovo }}
      aoAtualizar={recarregarDados}
    >
      <Campo valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por nome" />

      {lista.length === 0 ? (
        <EstadoVazio
          icone="book-outline"
          titulo="Nenhuma disciplina encontrada"
          mensagem={busca ? 'Tente outro termo de busca.' : 'Cadastre a primeira disciplina da instituição.'}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {lista.map((d, i) => {
            const quantasTurmas = buscarTurmasPorInstituicao(d.instituicaoId).filter((t) => t.disciplinaId === d.id).length;
            return (
              <EntradaAnimada key={d.id} indice={i}>
                <LinhaLista
                  iconeAvatar="book-outline"
                  corAvatar={Cores.azul}
                  titulo={d.nome}
                  subtitulo={d.descricao || `${quantasTurmas} turma(s)`}
                  mostrarSeta={false}
                  aoPressionar={() => abrirEdicao(d)}
                  direita={
                    <View style={e.acoesLinha}>
                      <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                      <TouchableOpacity
                        onPress={() => setParaExcluir(d.id)}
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
        titulo={editandoId ? 'Editar disciplina' : 'Nova disciplina'}
      >
        <Campo rotulo="Nome" valor={form.nome} aoMudar={definir('nome')} placeholder="Ex: Matemática, Português..." />
        <Campo rotulo="Descrição (opcional)" valor={form.descricao} aoMudar={definir('descricao')} placeholder="Alguma observação sobre a disciplina" />

        {erroLocal ? <Text style={e.erro}>{erroLocal}</Text> : null}

        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoId ? 'Salvar' : 'Cadastrar'} aoPressionar={salvar} carregando={salvando} variante="sucesso" style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir esta disciplina?"
        aoConfirmar={async () => {
          try {
            await removerDisciplina(paraExcluir);
            mostrarToast('Disciplina removida.');
          } catch (erro) {
            mostrarToast(erro.message || 'Não foi possível excluir a disciplina.', 'erro');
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
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 10 },
});
