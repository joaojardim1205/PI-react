import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Cores, Raio, comAlfa } from '../estilos/tema';

// Selo com o código da menção (ND, ED, D, PD...) na cor configurada pela instituição.
export default function MencaoBadge({ codigo, cor = Cores.roxo, grande = false }) {
  if (!codigo) return null;
  return (
    <View style={[e.selo, grande && e.grande, { backgroundColor: comAlfa(cor, 0.15) }]}>
      <Text style={[e.texto, grande && e.textoGrande, { color: cor }]}>{codigo}</Text>
    </View>
  );
}

const e = StyleSheet.create({
  selo: { minWidth: 34, paddingHorizontal: 8, height: 26, borderRadius: Raio.sm, alignItems: 'center', justifyContent: 'center' },
  grande: { minWidth: 52, height: 40, borderRadius: Raio.md },
  texto: { fontSize: 12, fontWeight: '800' },
  textoGrande: { fontSize: 17 },
});
