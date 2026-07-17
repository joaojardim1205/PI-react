import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import { SeletorCor } from '../../componentes/Seletores';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

const FORM_VAZIO = { nome: '', endereco: '', cor: Cores.azul };

/**
 * Tela do Coordenador para cadastrar e gerenciar instituições.
 * (Movida da área do professor para a área administrativa.)
 */
export default function TelaCadastroInstituicao() {
  const { instituicoes, buscarTurmasPorInstituicao, adicionarInstituicao, removerInstituicao } = useDados();

  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState(FORM_VAZIO);
  const [erro, setErro] = useState('');
  const [paraExcluir, setParaExcluir] = useState(null);

  const definir = (chave) => (valor) => setForm(p => ({ ...p, [chave]: valor }));

  const cadastrar = async () => {
    if (!form.nome.trim()) { setErro('Informe o nome da instituição.'); return; }
    try {
      setErro('');
      await adicionarInstituicao({ nome: form.nome.trim(), endereco: form.endereco.trim(), cor: form.cor });
      setForm(FORM_VAZIO);
      setModalAberto(false);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível cadastrar a instituição.');
    }
  };

  return (
    <LayoutApp
      titulo="Instituições"
      subtitulo="Cadastre e gerencie as escolas da rede."
      acaoDireita={{ icone: 'add', aoPressionar: () => { setErro(''); setModalAberto(true); } }}
    >
      {instituicoes.length === 0 ? (
        <View style={e.vazio}>
          <Ionicons name="business-outline" size={44} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Nenhuma instituição cadastrada.</Text>
        </View>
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
                direita={
                  <Ionicons
                    name="trash-outline" size={20} color={Cores.coral}
                    onPress={() => setParaExcluir(inst.id)} style={{ paddingHorizontal: 6 }}
                  />
                }
              />
            </EntradaAnimada>
          ))}
        </View>
      )}

      <ModalFormulario visivel={modalAberto} aoFechar={() => setModalAberto(false)} titulo="Nova Instituição">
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
          <Botao titulo="Cadastrar" aoPressionar={cadastrar} cor={form.cor} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir esta instituição?"
        aoConfirmar={async () => {
          try {
            await removerInstituicao(paraExcluir);
            setParaExcluir(null);
          } catch (falha) {
            setErro(falha.message || 'Não foi possível excluir a instituição.');
            setParaExcluir(null);
          }
        }}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14 },
  previa: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Cores.fundoCartao, borderRadius: 14, padding: 14, marginBottom: 16 },
  previaIcone: { width: 50, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  previaNome: { flex: 1, fontSize: 16, fontWeight: '800', color: Cores.texto },
  erro: { color: Cores.coral, fontSize: 12, marginBottom: 6 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
