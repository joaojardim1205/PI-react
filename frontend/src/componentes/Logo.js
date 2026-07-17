import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../estilos/tema';

/**
 * Logo da aplicação Easy Class.
 * Caixa com ícone de escola e selo de "check" verde.
 */
export default function Logo({ mostrarTexto = true, tamanho = 58 }) {
  const tamIcone = Math.round(tamanho * 0.52);
  return (
    <View style={e.container}>
      <View style={[e.caixa, { width: tamanho, height: tamanho }]}>
        <Ionicons name="school-outline" size={tamIcone} color={Cores.primaria} />
        <View style={e.selo}>
          <Ionicons name="checkmark" size={9} color="white" />
        </View>
      </View>
      {mostrarTexto && <Text style={e.marca}>easy class</Text>}
    </View>
  );
}

const e = StyleSheet.create({
  container: { alignItems: 'center', marginBottom: 4 },
  caixa: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Cores.primaria,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  selo: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Cores.verde,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Cores.fundo,
  },
  marca: { fontSize: 14, fontWeight: '600', color: Cores.primaria, letterSpacing: 0.8 },
});
