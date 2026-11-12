import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Cores, Espaco, Raio, sombra } from '../estilos/tema';

// Controle segmentado: abas: [{ valor, rotulo, contagem? }].
export default function Abas({ abas, valor, aoMudar }) {
  return (
    <View style={e.trilho} accessibilityRole="tablist">
      {abas.map((aba) => {
        const ativa = aba.valor === valor;
        return (
          <Pressable
            key={aba.valor}
            onPress={() => aoMudar(aba.valor)}
            style={[e.aba, ativa && e.ativa]}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
          >
            <Text style={[e.texto, ativa && e.textoAtivo]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {aba.rotulo}{aba.contagem !== undefined ? ` · ${aba.contagem}` : ''}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const e = StyleSheet.create({
  trilho: {
    flexDirection: 'row', backgroundColor: Cores.bordaSuave, borderRadius: Raio.md, padding: 3,
  },
  aba: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: Raio.sm, paddingHorizontal: Espaco.xs },
  ativa: { backgroundColor: Cores.superficie, ...sombra(1) },
  texto: { fontSize: 13, fontWeight: '700', color: Cores.textoClaro },
  textoAtivo: { color: Cores.texto },
});
