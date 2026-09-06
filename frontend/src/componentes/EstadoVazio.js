import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../estilos/tema';
import Botao from './Botao';

/**
 * Estado vazio padrão: ícone + título + mensagem + ação opcional.
 * Usado no lugar de blocos "vazio" repetidos manualmente em cada tela.
 */
export default function EstadoVazio({ icone = 'file-tray-outline', titulo, mensagem, acao }) {
  return (
    <View style={e.raiz}>
      <Ionicons name={icone} size={44} color={Cores.textoClaro} />
      {titulo ? <Text style={e.titulo}>{titulo}</Text> : null}
      {mensagem ? <Text style={e.mensagem}>{mensagem}</Text> : null}
      {acao ? (
        <Botao
          titulo={acao.titulo}
          icone={acao.icone}
          aoPressionar={acao.aoPressionar}
          style={{ marginTop: 14 }}
        />
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  raiz: {
    alignItems: 'center', justifyContent: 'center', paddingVertical: 46, paddingHorizontal: 24,
    backgroundColor: Cores.fundo, borderRadius: 16, borderWidth: 1, borderColor: Cores.bordaSuave,
  },
  titulo: { fontSize: 15, fontWeight: '800', color: Cores.texto, marginTop: 12, textAlign: 'center' },
  mensagem: { fontSize: 13, color: Cores.textoClaro, marginTop: 4, textAlign: 'center', lineHeight: 19 },
});
