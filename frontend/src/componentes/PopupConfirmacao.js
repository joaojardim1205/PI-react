import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, sombra } from '../estilos/tema';

/**
 * Popup de confirmação no estilo roxo do protótipo (Figma).
 * Ex.: "Quer mesmo sair sem salvar?", "Quer mesmo excluir?", "Quer mesmo arquivar?"
 */
export default function PopupConfirmacao({
  visivel,
  mensagem,
  textoConfirmar = 'Sim',
  textoCancelar = 'Não',
  aoConfirmar,
  aoCancelar,
}) {
  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoCancelar}>
      <View style={e.fundo}>
        <View style={e.caixa}>
          <TouchableOpacity
            style={e.fechar}
            onPress={aoCancelar}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close" size={18} color={Cores.branco} />
          </TouchableOpacity>

          <Text style={e.mensagem}>{mensagem}</Text>

          <View style={e.linhaBotoes}>
            <TouchableOpacity style={[e.botao, e.botaoConfirmar]} onPress={aoConfirmar} activeOpacity={0.8}>
              <Text style={e.textoBotao}>{textoConfirmar}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[e.botao, e.botaoCancelar]} onPress={aoCancelar} activeOpacity={0.8}>
              <Text style={e.textoBotao}>{textoCancelar}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const e = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  caixa: {
    width: '100%',
    maxWidth: 300,
    backgroundColor: Cores.roxo,
    borderRadius: 16,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    ...sombra(8),
  },
  fechar: { position: 'absolute', top: 10, right: 10 },
  mensagem: {
    color: Cores.branco,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 22,
    lineHeight: 22,
  },
  linhaBotoes: { flexDirection: 'row', gap: 12 },
  botao: {
    paddingVertical: 9,
    paddingHorizontal: 26,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  botaoConfirmar: { backgroundColor: Cores.roxoEscuro },
  botaoCancelar: { backgroundColor: 'rgba(255,255,255,0.25)' },
  textoBotao: { color: Cores.branco, fontWeight: '700', fontSize: 14 },
});
