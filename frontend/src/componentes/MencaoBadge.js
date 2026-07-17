import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Cores } from '../estilos/tema';

/**
 * MencaoBadge — pílula colorida que representa uma menção qualitativa
 * (ex.: ND, ED, D, PD) ou uma nota quantitativa.
 */
export default function MencaoBadge({ codigo, cor = Cores.roxo, tamanho = 'medio' }) {
  const ehGrande = tamanho === 'grande';
  const ehPequeno = tamanho === 'pequeno';
  return (
    <View
      style={[
        e.base,
        { backgroundColor: cor },
        ehGrande && e.grande,
        ehPequeno && e.pequeno,
      ]}
    >
      <Text style={[e.texto, ehGrande && e.textoGrande, ehPequeno && e.textoPequeno]}>{codigo}</Text>
    </View>
  );
}

const e = StyleSheet.create({
  base: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999,
    minWidth: 42, alignItems: 'center', justifyContent: 'center',
  },
  grande: { paddingHorizontal: 18, paddingVertical: 10, minWidth: 64 },
  pequeno: { paddingHorizontal: 8, paddingVertical: 3, minWidth: 32 },
  texto: { color: Cores.branco, fontWeight: '900', fontSize: 14, letterSpacing: 0.5 },
  textoGrande: { fontSize: 20 },
  textoPequeno: { fontSize: 11 },
});
