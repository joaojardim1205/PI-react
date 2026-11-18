import React from 'react';
import {
  View, Text, Pressable, StyleSheet, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, Espaco, Raio, comAlfa } from '../estilos/tema';

/**
 * Grade de atalhos coloridos dos painéis: cada função com ícone e cor próprios.
 * Colunas pela largura da tela: 2 em celulares pequenos, 3 no padrão, até 6 em tablets/web.
 * itens: [{ titulo, icone (Ionicons sólido), cor, aoPressionar, contador?, rotuloContador? }]
 * rotuloContador diz ao leitor de tela o que o número significa (ex.: "sem professor").
 */
export default function Atalhos({ itens }) {
  const { width } = useWindowDimensions();
  const colunas = Math.min(itens.length, width < 360 ? 2 : width < 600 ? 3 : 6);
  const linhas = [];
  for (let i = 0; i < itens.length; i += colunas) linhas.push(itens.slice(i, i + colunas));

  return (
    <View style={e.grade}>
      {linhas.map((linha) => (
        <View key={linha.map((item) => item.titulo).join('|')} style={e.linha}>
          {linha.map((item) => <Atalho key={item.titulo} {...item} />)}
          {/* Completa a última linha para os blocos manterem a mesma largura. */}
          {Array.from({ length: colunas - linha.length }, (_, i) => <View key={`vazio-${i}`} style={e.vazio} />)}
        </View>
      ))}
    </View>
  );
}

function Atalho({
  titulo, icone, cor = Cores.primaria, aoPressionar, contador, rotuloContador,
}) {
  return (
    <Pressable
      onPress={aoPressionar}
      style={({ pressed }) => [
        e.atalho,
        { backgroundColor: comAlfa(cor, 0.1), borderColor: comAlfa(cor, 0.2) },
        pressed && e.pressionado,
      ]}
      accessibilityRole="button"
      accessibilityLabel={contador ? `${titulo}, ${contador} ${rotuloContador || ''}`.trim() : titulo}
    >
      <View style={[e.icone, { backgroundColor: cor }]}>
        <Ionicons name={icone} size={22} color={Cores.branco} />
      </View>
      <Text style={e.titulo} numberOfLines={2}>{titulo}</Text>
      {contador ? (
        <View style={[e.contador, { backgroundColor: cor }]}>
          <Text style={e.contadorTexto}>{contador}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const e = StyleSheet.create({
  grade: { gap: Espaco.sm },
  linha: { flexDirection: 'row', gap: Espaco.sm },
  vazio: { flex: 1 },
  atalho: {
    flex: 1, alignItems: 'center', gap: Espaco.sm, minHeight: 104,
    paddingVertical: Espaco.md, paddingHorizontal: Espaco.xs,
    borderRadius: Raio.lg, borderWidth: 1,
  },
  pressionado: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  icone: {
    width: 46, height: 46, borderRadius: Raio.md, alignItems: 'center', justifyContent: 'center',
  },
  titulo: { fontSize: 13, fontWeight: '800', color: Cores.texto, textAlign: 'center' },
  contador: {
    position: 'absolute', top: 6, right: 6, minWidth: 22, height: 22, paddingHorizontal: 6,
    borderRadius: Raio.total, alignItems: 'center', justifyContent: 'center',
  },
  contadorTexto: { fontSize: 11, fontWeight: '900', color: Cores.branco },
});
