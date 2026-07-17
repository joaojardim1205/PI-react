import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, sombra, PaletaPersonalizada } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import PressavelAnimado from '../../componentes/PressavelAnimado';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';
import { SeletorIcone, SeletorCor, SeletorOpcao } from '../../componentes/Seletores';

const MODOS = [
  { valor: 'quantitativo', rotulo: 'Quantitativo', icone: 'calculator-outline' },
  { valor: 'qualitativo',  rotulo: 'Qualitativo',  icone: 'ribbon-outline' },
  { valor: 'misto',        rotulo: 'Misto',        icone: 'git-merge-outline' },
];
const ROTULO_MODO = { quantitativo: 'Nota numérica', qualitativo: 'Menção', misto: 'Nota + Menção' };

const FORM_VAZIO = { nome: '', descricao: '', icone: 'document-text-outline', cor: PaletaPersonalizada[0], modo: 'quantitativo' };

/**
 * Tela de gerenciamento dos TIPOS DE AVALIAÇÃO.
 * O professor pode criar quantos tipos quiser, escolhendo nome, ícone,
 * cor, descrição e o modo de avaliação. Totalmente personalizável.
 */
export default function TelaTiposAvaliacao() {
  const { tiposAvaliacao, adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao } = useDados();

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erro, setErro] = useState('');

  const definir = (chave) => (valor) => setForm(p => ({ ...p, [chave]: valor }));

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setErro('');
    setModalAberto(true);
  };

  const abrirEdicao = (tipo) => {
    setEditandoId(tipo.id);
    setForm({ nome: tipo.nome, descricao: tipo.descricao, icone: tipo.icone, cor: tipo.cor, modo: tipo.modo });
    setErro('');
    setModalAberto(true);
  };

  const salvar = async () => {
    if (!form.nome.trim()) { setErro('Dê um nome ao tipo de avaliação.'); return; }
    try {
      setErro('');
      if (editandoId) {
        await atualizarTipoAvaliacao(editandoId, { ...form, nome: form.nome.trim() });
      } else {
        await adicionarTipoAvaliacao({ ...form, nome: form.nome.trim() });
      }
      setModalAberto(false);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível salvar o tipo de avaliação.');
    }
  };

  const confirmarExcluir = async () => {
    try {
      await removerTipoAvaliacao(paraExcluir);
      setParaExcluir(null);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível excluir o tipo de avaliação.');
      setParaExcluir(null);
    }
  };

  return (
    <LayoutApp
      titulo="Tipos de Avaliação"
      subtitulo="Crie e personalize quantos tipos de avaliação você quiser."
      acaoDireita={{ icone: 'add', aoPressionar: abrirNovo }}
    >
      <View style={{ gap: 12 }}>
        {tiposAvaliacao.map((tipo, i) => (
          <EntradaAnimada key={tipo.id} indice={i}>
            <PressavelAnimado style={e.cartao} onPress={() => abrirEdicao(tipo)} escala={0.98}>
              <View style={[e.iconeCirculo, { backgroundColor: tipo.cor }]}>
                <Ionicons name={tipo.icone} size={24} color={Cores.branco} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={e.nome}>{tipo.nome}</Text>
                <Text style={e.descricao} numberOfLines={1}>
                  {tipo.descricao || 'Sem descrição'}
                </Text>
                <View style={[e.tagModo, { backgroundColor: tipo.cor + '22' }]}>
                  <Text style={[e.tagModoTexto, { color: tipo.cor }]}>{ROTULO_MODO[tipo.modo]}</Text>
                </View>
              </View>
              <View style={e.acoes}>
                <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                {tipo.removivel !== false && (
                  <TouchableOpacity
                    onPress={() => setParaExcluir(tipo.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                  </TouchableOpacity>
                )}
              </View>
            </PressavelAnimado>
          </EntradaAnimada>
        ))}

        <PressavelAnimado style={e.adicionar} onPress={abrirNovo}>
          <Ionicons name="add-circle-outline" size={22} color={Cores.primaria} />
          <Text style={e.adicionarTexto}>Criar novo tipo de avaliação</Text>
        </PressavelAnimado>
      </View>

      {/* MODAL CRIAR / EDITAR */}
      <ModalFormulario
        visivel={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editandoId ? 'Editar tipo' : 'Novo tipo de avaliação'}
      >
        {/* prévia ao vivo */}
        <View style={e.previa}>
          <View style={[e.previaIcone, { backgroundColor: form.cor }]}>
            <Ionicons name={form.icone} size={26} color={Cores.branco} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={e.previaNome}>{form.nome || 'Nome do tipo'}</Text>
            <Text style={e.previaModo}>{ROTULO_MODO[form.modo]}</Text>
          </View>
        </View>

        <Campo rotulo="Nome" valor={form.nome} aoMudar={definir('nome')} placeholder="Ex: Seminário, Projeto, Autoavaliação..." />
        <Campo rotulo="Descrição (opcional)" valor={form.descricao} aoMudar={definir('descricao')} placeholder="Como esse tipo é avaliado" />

        <SeletorOpcao rotulo="Modo de avaliação" opcoes={MODOS} valor={form.modo} aoSelecionar={definir('modo')} cor={form.cor} />
        <SeletorIcone valor={form.icone} aoSelecionar={definir('icone')} cor={form.cor} />
        <SeletorCor valor={form.cor} aoSelecionar={definir('cor')} />

        {erro ? <Text style={e.erro}>{erro}</Text> : null}

        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoId ? 'Salvar' : 'Criar'} aoPressionar={salvar} cor={form.cor} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir este tipo?"
        aoConfirmar={confirmarExcluir}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  cartao: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Cores.fundo, borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(2),
  },
  iconeCirculo: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  nome: { fontSize: 16, fontWeight: '800', color: Cores.texto },
  descricao: { fontSize: 12, color: Cores.textoClaro, marginTop: 2 },
  tagModo: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, marginTop: 6 },
  tagModoTexto: { fontSize: 11, fontWeight: '800' },
  acoes: { gap: 14, alignItems: 'center' },
  adicionar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 16, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed',
    borderColor: Cores.azulClaro, backgroundColor: Cores.fundoCartao,
  },
  adicionarTexto: { fontSize: 14, fontWeight: '700', color: Cores.primaria },
  previa: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Cores.fundoCartao, borderRadius: 14, padding: 14, marginBottom: 16,
  },
  previaIcone: { width: 50, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  previaNome: { fontSize: 16, fontWeight: '800', color: Cores.texto },
  previaModo: { fontSize: 12, color: Cores.textoClaro, marginTop: 2 },
  erro: { color: Cores.coral, fontSize: 12, marginBottom: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
