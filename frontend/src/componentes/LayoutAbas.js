import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cores, corPorPapel } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';

/**
 * Barra de abas inferior de cada área (professor, coordenação, administração).
 * abas: [{ nome (arquivo da rota), titulo, icone (Ionicons sem o sufixo -outline) }].
 */
export default function LayoutAbas({ abas }) {
  const { usuario } = useAutenticacao();
  const margens = useSafeAreaInsets();
  const cor = corPorPapel(usuario?.papel);

  return (
    <Tabs
      backBehavior="none"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cor,
        tabBarInactiveTintColor: Cores.textoFraco,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: Cores.superficie,
          borderTopColor: Cores.bordaSuave,
          height: 60 + margens.bottom,
          paddingTop: 6,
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
              <Ionicons name={focused ? aba.icone : `${aba.icone}-outline`} size={24} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
