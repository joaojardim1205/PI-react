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
import { ProvedorToast } from '../src/contextos/ContextoToast';

/**
 * Layout raiz do Expo Router.
 *
 * Estrutura:
 *   GestureHandlerRootView → SafeAreaProvider → ProvedorAutenticacao → ProvedorDados → ProvedorToast → Guarda
 *
 * A Guarda decide automaticamente quais rotas exibir conforme o estado
 * de autenticação (público / professor / coordenação / administração),
 * reproduzindo o comportamento do antigo `Navegacao.js` baseado em
 * React Navigation.
 */
export default function LayoutRaiz() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ProvedorAutenticacao>
          <ProvedorDados>
            <ProvedorToast>
              <StatusBar style="dark" />
              <Guarda />
            </ProvedorToast>
          </ProvedorDados>
        </ProvedorAutenticacao>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const ROTAS_ADMIN = '/admin';
const ROTAS_COORDENACAO = '/coordenacao';
const ROTAS_PROFESSOR = '/professor';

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

  const emLogin = pathname === '/login' || pathname === '/';
  const emAreaAdmin = pathname.startsWith(ROTAS_ADMIN);
  const emAreaCoordenacao = pathname.startsWith(ROTAS_COORDENACAO);
  const emAreaProfessor = pathname.startsWith(ROTAS_PROFESSOR);

  // Administração → acessa a própria área e também a de Coordenação.
  if (usuario.papel === 'admin') {
    if (emAreaProfessor || emLogin) return <Redirect href="/admin/painel" />;
    return <Pilha />;
  }

  // Coordenação → só acessa a própria área.
  if (usuario.papel === 'coordenacao') {
    if (emAreaAdmin || emAreaProfessor || emLogin) return <Redirect href="/coordenacao/painel" />;
    return <Pilha />;
  }

  // Professor → só acessa a própria área.
  if (emAreaAdmin || emAreaCoordenacao || emLogin) return <Redirect href="/professor/inicio" />;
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
