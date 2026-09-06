import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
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
import { SeletorCor } from '../../componentes/Seletores';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

const FORM_VAZIO = { nome: '', endereco: '', cor: Cores.azul };

/**
 * Tela da Administração para cadastrar, editar e gerenciar instituições.
 * Exclusiva do papel ADMIN — a Coordenação não tem acesso.
 */
export default function TelaCadastroInstituicao() {
  const {
    instituicoes, buscarTurmasPorInstituicao,
    adicionarInstituicao, atualizarInstituicao, removerInstituicao, recarregarDados,
  } = useDados();
  const { mostrarToast } = useToast();

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);
  const [erro, setErro] = useState('');
  const [paraExcluir, setParaExcluir] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const definir = (chave) => (valor) => setForm(p => ({ ...p, [chave]: valor }));

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setErro('');
    setModalAberto(true);
  };

  const abrirEdicao = (inst) => {
    setEditandoId(inst.id);
    setForm({ nome: inst.nome, endereco: inst.endereco, cor: inst.cor });
    setErro('');
    setModalAberto(true);
  };

  const salvar = async () => {
    if (!form.nome.trim()) { setErro('Informe o nome da instituição.'); return; }
    setSalvando(true);
    try {
      setErro('');
      const dados = { nome: form.nome.trim(), endereco: form.endereco.trim(), cor: form.cor };
      if (editandoId) {
        await atualizarInstituicao(editandoId, dados);
        mostrarToast('Instituição atualizada.');
      } else {
        await adicionarInstituicao(dados);
        mostrarToast('Instituição cadastrada.');
      }
      setForm(FORM_VAZIO);
      setModalAberto(false);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível salvar a instituição.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <LayoutApp
      titulo="Instituições"
      subtitulo="Cadastre e gerencie as escolas da rede."
      acaoDireita={{ icone: 'add', aoPressionar: abrirNovo }}
      aoAtualizar={recarregarDados}
    >
      {instituicoes.length === 0 ? (
        <EstadoVazio
          icone="business-outline"
          titulo="Nenhuma instituição cadastrada"
          mensagem="Cadastre a primeira escola da rede."
        />
      ) : (
        <View style={{ gap: 10 }}>
          {instituicoes.map((inst, i) => (
            <EntradaAnimada key={inst.id} indice={i}>
              <LinhaLista
                iconeAvatar="business-outline"
                corAvatar={inst.cor}
                titulo={inst.nome}
                subtitulo={`${inst.endereco || 'Sem endereço'} · ${buscarTurmasPorInstituicao(inst.id).length} turmas`}
                mostrarSeta={false}
                aoPressionar={() => abrirEdicao(inst)}
                direita={
                  <View style={e.acoesLinha}>
                    <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                    <TouchableOpacity
                      onPress={() => setParaExcluir(inst.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                    </TouchableOpacity>
                  </View>
                }
              />
            </EntradaAnimada>
          ))}
        </View>
      )}

      <ModalFormulario
        visivel={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editandoId ? 'Editar Instituição' : 'Nova Instituição'}
      >
        <View style={e.previa}>
          <View style={[e.previaIcone, { backgroundColor: form.cor }]}>
            <Ionicons name="business" size={26} color={Cores.branco} />
          </View>
          <Text style={e.previaNome}>{form.nome || 'Nome da instituição'}</Text>
        </View>
        <Campo rotulo="Nome da Instituição" valor={form.nome} aoMudar={definir('nome')} placeholder="Ex: Colégio Exemplo" />
        <Campo rotulo="Endereço / Cidade" valor={form.endereco} aoMudar={definir('endereco')} placeholder="Ex: Novo Hamburgo" />
        <SeletorCor rotulo="Cor de identificação" valor={form.cor} aoSelecionar={definir('cor')} />
        {erro ? <Text style={e.erro}>{erro}</Text> : null}
        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoId ? 'Salvar' : 'Cadastrar'} aoPressionar={salvar} carregando={salvando} cor={form.cor} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir esta instituição?"
        aoConfirmar={async () => {
          try {
            await removerInstituicao(paraExcluir);
            mostrarToast('Instituição removida.');
            setParaExcluir(null);
          } catch (falha) {
            mostrarToast(falha.message || 'Não foi possível excluir a instituição.', 'erro');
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
  previa: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Cores.fundoCartao, borderRadius: 14, padding: 14, marginBottom: 16 },
  previaIcone: { width: 50, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  previaNome: { flex: 1, fontSize: 16, fontWeight: '800', color: Cores.texto },
  erro: { color: Cores.coral, fontSize: 12, marginBottom: 6 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
