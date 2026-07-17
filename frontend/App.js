import 'react-native-gesture-handler';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { ProvedorAutenticacao } from './src/contextos/ContextoAutenticacao';
import { ProvedorDados } from './src/contextos/ContextoDados';
import Navegacao from './src/navegacao/Navegacao';

/**
 * Componente raiz do aplicativo Easy Class.
 *
 * Estrutura:
 *   GestureHandlerRootView → SafeAreaProvider → ProvedorAutenticacao → Navegacao
 *
 * A navegação decide automaticamente quais rotas exibir conforme o estado
 * de autenticação (público / professor / coordenador).
 */
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ProvedorAutenticacao>
          <ProvedorDados>
            <StatusBar style="dark" />
            <Navegacao />
          </ProvedorDados>
        </ProvedorAutenticacao>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
