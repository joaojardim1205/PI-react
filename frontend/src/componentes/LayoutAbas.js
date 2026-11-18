import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cores, Raio, corPorPapel, comAlfa } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';

/**
 * Barra de abas inferior de cada área (professor, coordenação, administração).
 * A aba ativa ganha uma "pílula" na cor do perfil.
 * abas: [{ nome (arquivo da rota), titulo, icone (Ionicons sem o sufixo -outline) }].
 */
export default function LayoutAbas({ abas }) {
  const { usuario } = useAutenticacao();
  const margens = useSafeAreaInsets();
  const cor = corPorPapel(usuario?.papel);
  const estreito = useWindowDimensions().width < 400; // rótulos menores para caberem

  return (
    <Tabs
      backBehavior="none"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cor,
        tabBarInactiveTintColor: Cores.textoClaro,
        tabBarLabelStyle: {
          fontSize: estreito ? 10 : 11, letterSpacing: estreito ? -0.3 : 0, fontWeight: '700', marginTop: 2,
        },
        // Sem respiro lateral: com 5 abas, "Professores" e "Coordenadores" precisam da largura toda.
        tabBarItemStyle: { paddingHorizontal: 0 },
        tabBarStyle: {
          backgroundColor: Cores.superficie,
          borderTopColor: Cores.bordaSuave,
          height: 66 + margens.bottom,
          paddingTop: 8,
        },
      }}
    >
      {abas.map((aba) => (
        <Tabs.Screen
          key={aba.nome}
          name={aba.nome}
          options={{
            title: aba.titulo,
            tabBarIcon: ({ color, focused }) => (
              <View style={[e.pilula, focused && { backgroundColor: comAlfa(cor, 0.14) }]}>
                <Ionicons name={focused ? aba.icone : `${aba.icone}-outline`} size={22} color={color} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const e = StyleSheet.create({
  pilula: {
    width: 56, height: 30, borderRadius: Raio.total, alignItems: 'center', justifyContent: 'center',
  },
});
