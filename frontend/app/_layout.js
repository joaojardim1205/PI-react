import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';

import { Cores } from '../src/estilos/tema';
import { ProvedorAutenticacao, useAutenticacao } from '../src/contextos/ContextoAutenticacao';
import { ProvedorDados } from '../src/contextos/ContextoDados';
import { ProvedorPreferencias } from '../src/contextos/ContextoPreferencias';
import { ProvedorToast } from '../src/contextos/ContextoToast';

/**
 * Layout raiz. Autenticação precisa ser o provedor mais externo (Dados depende dela).
 * Cada área só existe para o perfil certo (Stack.Protected): ao entrar ou sair,
 * o Expo Router volta para "/" (app/index.js), que leva à tela inicial do perfil.
 */
export default function LayoutRaiz() {
  return (
    <GestureHandlerRootView style={e.flex}>
      <SafeAreaProvider>
        <ProvedorAutenticacao>
          <ProvedorDados>
            <ProvedorPreferencias>
              <ProvedorToast>
                <StatusBar style="dark" />
                <Rotas />
              </ProvedorToast>
            </ProvedorPreferencias>
          </ProvedorDados>
        </ProvedorAutenticacao>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Rotas() {
  const { usuario, carregando } = useAutenticacao();
  const papel = usuario?.papel;

  if (carregando) {
    return (
      <View style={e.carregando}>
        <ActivityIndicator size="large" color={Cores.primaria} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="login" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={papel === 'professor'}>
        <Stack.Screen name="professor" />
      </Stack.Protected>
      {/* A administração também usa as ferramentas da coordenação. */}
      <Stack.Protected guard={papel === 'coordenacao' || papel === 'admin'}>
        <Stack.Screen name="coordenacao" />
      </Stack.Protected>
      <Stack.Protected guard={papel === 'admin'}>
        <Stack.Screen name="admin" />
      </Stack.Protected>
      <Stack.Protected guard={Boolean(usuario)}>
        <Stack.Screen name="perfil" />
        <Stack.Screen name="exportar" />
      </Stack.Protected>
    </Stack>
  );
}

const e = StyleSheet.create({
  flex: { flex: 1 },
  carregando: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Cores.fundo },
});
