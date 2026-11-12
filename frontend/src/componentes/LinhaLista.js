import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, Espaco } from '../estilos/tema';
import Avatar from './Avatar';
import Cartao from './Cartao';

/**
 * Linha de lista: avatar (iniciais do `titulo` ou `icone`), textos e elemento à direita.
 * `aoSegurar` (toque longo) costuma abrir edição/remoção.
 */
export default function LinhaLista({
  titulo,
  subtitulo,
  detalhe,
  icone,
  cor = Cores.primaria,
  semAvatar = false,
  direita,
  aoPressionar,
  aoSegurar,
  mostrarSeta = true,
}) {
  return (
    <Cartao aoPressionar={aoPressionar} aoSegurar={aoSegurar} style={e.linha} acessivel={titulo}>
      {semAvatar ? null : <Avatar nome={titulo} icone={icone} cor={cor} />}
      <View style={e.info}>
        <Text style={e.titulo} numberOfLines={1}>{titulo}</Text>
        {subtitulo ? <Text style={e.subtitulo} numberOfLines={2}>{subtitulo}</Text> : null}
        {detalhe ? <Text style={e.detalhe} numberOfLines={1}>{detalhe}</Text> : null}
      </View>
      {direita}
      {aoPressionar && mostrarSeta ? <Ionicons name="chevron-forward" size={18} color={Cores.textoFraco} /> : null}
    </Cartao>
  );
}

const e = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md, paddingVertical: Espaco.md },
  info: { flex: 1 },
  titulo: { fontSize: 16, fontWeight: '700', color: Cores.texto },
  subtitulo: { fontSize: 13, color: Cores.textoClaro, marginTop: 2 },
  detalhe: { fontSize: 12, color: Cores.textoFraco, marginTop: 2 },
});
