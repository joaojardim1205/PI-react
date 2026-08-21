import 'react-native-gesture-handler';
import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Stack, Redirect, usePathname } from 'expo-router';

import { Cores } from '../src/estilos/tema';
import { ProvedorAutenticacao, useAutenticacao } from '../src/contextos/ContextoAutenticacao';
import { ProvedorDados } from '../src/contextos/ContextoDados';

/**
 * Layout raiz do Expo Router.
 *
 * Estrutura:
 *   GestureHandlerRootView → SafeAreaProvider → ProvedorAutenticacao → ProvedorDados → Guarda
 *
 * A Guarda decide automaticamente quais rotas exibir conforme o estado
 * de autenticação (público / professor / coordenador), reproduzindo o
 * comportamento do antigo `Navegacao.js` baseado em React Navigation.
 */
export default function LayoutRaiz() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ProvedorAutenticacao>
          <ProvedorDados>
            <StatusBar style="dark" />
            <Guarda />
          </ProvedorDados>
        </ProvedorAutenticacao>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const ROTAS_ADMIN = '/admin';
const ROTAS_PROFESSOR = '/professor';
const ROTAS_COMPARTILHADAS = ['/perfil'];

function Guarda() {
  const { usuario, carregando } = useAutenticacao();
  const pathname = usePathname();

  if (carregando) {
    return (
      <View style={e.carregando}>
        <ActivityIndicator size="large" color={Cores.primaria} />
      </View>
    );
  }

  // Não autenticado → só pode estar no login.
  if (!usuario) {
    if (pathname !== '/login') return <Redirect href="/login" />;
    return <Pilha />;
  }

  // Autenticado como coordenador → bloqueia área do professor e login.
  if (usuario.papel === 'admin') {
    const emAreaProfessor = pathname.startsWith(ROTAS_PROFESSOR);
    const emLogin = pathname === '/login' || pathname === '/';
    if (emAreaProfessor || emLogin) return <Redirect href="/admin/painel" />;
    return <Pilha />;
  }

  // Autenticado como professor → bloqueia área do coordenador e login.
  const emAreaAdmin = pathname.startsWith(ROTAS_ADMIN);
  const emLogin = pathname === '/login' || pathname === '/';
  if (emAreaAdmin || emLogin) return <Redirect href="/professor/inicio" />;
  return <Pilha />;
}

function Pilha() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
  );
}

const e = StyleSheet.create({
  carregando: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Cores.fundo },
});
