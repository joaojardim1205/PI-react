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
import MencaoBadge from '../../componentes/MencaoBadge';

const MODOS = [
  { valor: 'quantitativo', rotulo: 'Quantitativo', icone: 'calculator-outline' },
  { valor: 'qualitativo',  rotulo: 'Qualitativo',  icone: 'ribbon-outline' },
  { valor: 'misto',        rotulo: 'Misto',        icone: 'git-merge-outline' },
];
const ROTULO_MODO = { quantitativo: 'Nota numérica', qualitativo: 'Menção', misto: 'Nota + Menção' };

const FORM_VAZIO = { nome: '', descricao: '', icone: 'document-text-outline', cor: PaletaPersonalizada[0], modo: 'quantitativo' };
const FORM_MENCAO_VAZIO = { codigo: '', nome: '', cor: PaletaPersonalizada[4], notaMin: '0', notaMax: '10' };

/**
 * Tela de gerenciamento dos TIPOS DE AVALIAÇÃO.
 * O professor pode criar quantos tipos quiser, escolhendo nome, ícone,
 * cor, descrição e o modo de avaliação. Totalmente personalizável.
 */
export default function TelaTiposAvaliacao() {
  const {
    tiposAvaliacao, adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao,
    mencoes, adicionarMencao, atualizarMencao, removerMencao,
  } = useDados();

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erro, setErro] = useState('');

  const [modalMencaoAberto, setModalMencaoAberto] = useState(false);
  const [editandoMencaoCodigo, setEditandoMencaoCodigo] = useState(null);
  const [formMencao, setFormMencao] = useState(FORM_MENCAO_VAZIO);
  const [mencaoParaExcluir, setMencaoParaExcluir] = useState(null);
  const [erroMencao, setErroMencao] = useState('');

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

  const definirMencao = (chave) => (valor) => setFormMencao((p) => ({ ...p, [chave]: valor }));

  const abrirNovaMencao = () => {
    setEditandoMencaoCodigo(null);
    setFormMencao(FORM_MENCAO_VAZIO);
    setErroMencao('');
    setModalMencaoAberto(true);
  };

  const abrirEdicaoMencao = (mencao) => {
    setEditandoMencaoCodigo(mencao.codigo);
    setFormMencao({
      codigo: mencao.codigo,
      nome: mencao.nome,
      cor: mencao.cor,
      notaMin: String(mencao.notaMin),
      notaMax: String(mencao.notaMax),
    });
    setErroMencao('');
    setModalMencaoAberto(true);
  };

  const salvarMencao = async () => {
    const codigo = formMencao.codigo.trim().toUpperCase();
    if (!codigo || !formMencao.nome.trim()) { setErroMencao('Preencha o código e o nome.'); return; }
    if (!editandoMencaoCodigo && mencoes.some((m) => m.codigo === codigo)) {
      setErroMencao('Já existe uma menção com esse código.');
      return;
    }
    const notaMin = parseFloat(String(formMencao.notaMin).replace(',', '.'));
    const notaMax = parseFloat(String(formMencao.notaMax).replace(',', '.'));
    if (Number.isNaN(notaMin) || Number.isNaN(notaMax) || notaMin > notaMax) {
      setErroMencao('Informe uma faixa de nota válida (mínima ≤ máxima).');
      return;
    }
    try {
      setErroMencao('');
      const dados = { codigo, nome: formMencao.nome.trim(), cor: formMencao.cor, notaMin, notaMax };
      if (editandoMencaoCodigo) {
        await atualizarMencao(editandoMencaoCodigo, dados);
      } else {
        await adicionarMencao(dados);
      }
      setModalMencaoAberto(false);
    } catch (falha) {
      setErroMencao(falha.message || 'Não foi possível salvar a menção.');
    }
  };

  const confirmarExcluirMencao = async () => {
    try {
      await removerMencao(mencaoParaExcluir);
      setMencaoParaExcluir(null);
    } catch (falha) {
      setErroMencao(falha.message || 'Não foi possível excluir a menção.');
      setMencaoParaExcluir(null);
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

      {/* ESCALA DE MENÇÕES */}
      <Text style={e.secaoTitulo}>Escala de menções</Text>
      <Text style={e.secaoDescricao}>
        Usada nas avaliações qualitativas (ex.: ND, ED, D, PD). Cada menção cobre uma faixa de nota.
      </Text>
      <View style={{ gap: 12 }}>
        {mencoes.map((m, i) => (
          <EntradaAnimada key={m.codigo} indice={i}>
            <PressavelAnimado style={e.cartao} onPress={() => abrirEdicaoMencao(m)} escala={0.98}>
              <MencaoBadge codigo={m.codigo} cor={m.cor} tamanho="grande" />
              <View style={{ flex: 1 }}>
                <Text style={e.nome}>{m.nome}</Text>
                <Text style={e.descricao}>Nota de {m.notaMin} a {m.notaMax}</Text>
              </View>
              <View style={e.acoes}>
                <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                <TouchableOpacity
                  onPress={() => setMencaoParaExcluir(m.codigo)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                </TouchableOpacity>
              </View>
            </PressavelAnimado>
          </EntradaAnimada>
        ))}

        <PressavelAnimado style={e.adicionar} onPress={abrirNovaMencao}>
          <Ionicons name="add-circle-outline" size={22} color={Cores.primaria} />
          <Text style={e.adicionarTexto}>Criar nova menção</Text>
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

      {/* MODAL CRIAR / EDITAR MENÇÃO */}
      <ModalFormulario
        visivel={modalMencaoAberto}
        aoFechar={() => setModalMencaoAberto(false)}
        titulo={editandoMencaoCodigo ? 'Editar menção' : 'Nova menção'}
      >
        <View style={e.previaMencao}>
          <MencaoBadge codigo={formMencao.codigo || '??'} cor={formMencao.cor} tamanho="grande" />
          <Text style={e.previaNome}>{formMencao.nome || 'Nome da menção'}</Text>
        </View>

        <Campo rotulo="Código (sigla)" valor={formMencao.codigo} aoMudar={definirMencao('codigo')} placeholder="Ex: PD" />
        <Campo rotulo="Nome completo" valor={formMencao.nome} aoMudar={definirMencao('nome')} placeholder="Ex: Plenamente Desenvolvido" />
        <View style={e.linhaFaixa}>
          <View style={{ flex: 1 }}>
            <Campo rotulo="Nota mínima" valor={formMencao.notaMin} aoMudar={definirMencao('notaMin')} tipoTeclado="decimal-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Campo rotulo="Nota máxima" valor={formMencao.notaMax} aoMudar={definirMencao('notaMax')} tipoTeclado="decimal-pad" />
          </View>
        </View>
        <SeletorCor valor={formMencao.cor} aoSelecionar={definirMencao('cor')} />

        {erroMencao ? <Text style={e.erro}>{erroMencao}</Text> : null}

        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalMencaoAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoMencaoCodigo ? 'Salvar' : 'Criar'} aoPressionar={salvarMencao} cor={formMencao.cor} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!mencaoParaExcluir}
        mensagem="Quer mesmo excluir esta menção?"
        aoConfirmar={confirmarExcluirMencao}
        aoCancelar={() => setMencaoParaExcluir(null)}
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
  secaoTitulo: { fontSize: 17, fontWeight: '800', color: Cores.primaria, marginTop: 28, marginBottom: 4 },
  secaoDescricao: { fontSize: 12, color: Cores.textoClaro, marginBottom: 14, lineHeight: 17 },
  linhaFaixa: { flexDirection: 'row', gap: 10 },
  previaMencao: {
    alignItems: 'center', gap: 10, marginBottom: 14,
    backgroundColor: Cores.fundoCartao, borderRadius: 12, padding: 16,
  },
});
