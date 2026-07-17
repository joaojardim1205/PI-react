import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../estilos/tema';

/**
 * Avatar circular. Mostra iniciais ou um ícone de pessoa.
 */
export default function Avatar({ iniciais, tamanho = 48, cor = Cores.primaria }) {
  return (
    <View
      style={[
        e.base,
        { width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: cor },
      ]}
    >
      {iniciais ? (
        <Text style={[e.texto, { fontSize: tamanho * 0.38 }]}>{iniciais}</Text>
      ) : (
        <Ionicons name="person" size={tamanho * 0.5} color={Cores.branco} />
      )}
    </View>
  );
}

const e = StyleSheet.create({
  base: { justifyContent: 'center', alignItems: 'center' },
  texto: { color: Cores.branco, fontWeight: '800' },
});

// Função auxiliar exportada para gerar iniciais a partir de um nome
export function iniciaisDe(nome = '') {
  return nome
    .split(' ')
    .map(p => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
