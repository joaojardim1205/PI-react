import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Cores, Espaco, Raio, comAlfa, sombra,
} from '../estilos/tema';

// Bloco de número em destaque (ex.: "24 alunos"). Use dentro de <GradeEstatisticas>.
export default function Estatistica({
  icone, valor, rotulo, cor = Cores.primaria,
}) {
  return (
    <View style={e.caixa} accessible accessibilityLabel={`${rotulo}: ${valor}`}>
      <View style={[e.icone, { backgroundColor: comAlfa(cor, 0.12) }]}>
        <Ionicons name={icone} size={18} color={cor} />
      </View>
      <Text style={e.valor} numberOfLines={1} adjustsFontSizeToFit>{valor}</Text>
      <Text style={e.rotulo} numberOfLines={1}>{rotulo}</Text>
    </View>
  );
}

export function GradeEstatisticas({ children }) {
  return <View style={e.grade}>{children}</View>;
}

const e = StyleSheet.create({
  grade: { flexDirection: 'row', gap: Espaco.sm },
  caixa: {
    flex: 1, backgroundColor: Cores.superficie, borderRadius: Raio.lg,
    padding: Espaco.md, ...sombra(1),
  },
  icone: {
    width: 32, height: 32, borderRadius: Raio.sm, alignItems: 'center', justifyContent: 'center', marginBottom: Espaco.sm,
  },
  valor: { fontSize: 22, fontWeight: '800', color: Cores.texto },
  rotulo: { fontSize: 12, color: Cores.textoClaro, fontWeight: '600', marginTop: 2 },
});
