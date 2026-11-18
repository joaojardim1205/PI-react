import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  Cores, Espaco, Raio, Texto, sombra,
} from '../estilos/tema';

// Superfície branca padrão. Com `aoPressionar` vira botão (com feedback de toque).
export default function Cartao({ children, aoPressionar, aoSegurar, style, acessivel }) {
  if (!aoPressionar && !aoSegurar) return <View style={[e.cartao, style]}>{children}</View>;
  return (
    <Pressable
      onPress={aoPressionar}
      onLongPress={aoSegurar}
      style={({ pressed }) => [e.cartao, style, pressed && e.pressionado]}
      accessibilityRole="button"
      accessibilityLabel={acessivel}
    >
      {children}
    </Pressable>
  );
}

// Título de seção com ação opcional à direita ("Ver todas", "+ Nova"...).
export function Secao({ titulo, acao, aoPressionarAcao, style }) {
  return (
    <View style={[e.secao, style]}>
      <Text style={Texto.secao} accessibilityRole="header">{titulo}</Text>
      {acao ? (
        <Pressable onPress={aoPressionarAcao} hitSlop={10} accessibilityRole="button">
          <Text style={e.secaoAcao}>{acao}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  cartao: {
    backgroundColor: Cores.superficie,
    borderRadius: Raio.lg,
    padding: Espaco.lg,
    ...sombra(1),
  },
  pressionado: { opacity: 0.75, transform: [{ scale: 0.99 }] },
  secao: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: Espaco.md,
  },
  secaoAcao: { fontSize: 14, fontWeight: '700', color: Cores.primaria },
});
