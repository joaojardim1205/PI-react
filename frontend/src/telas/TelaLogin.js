import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Cores } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import Decoracoes from '../componentes/Decoracoes';
import Logo from '../componentes/Logo';
import Campo from '../componentes/Campo';
import Botao from '../componentes/Botao';

/**
 * Tela de login única. O papel (professor, coordenação ou administração)
 * vem do backend a partir das credenciais — o redirecionamento para a
 * área correta acontece automaticamente em `app/_layout.js`.
 */
export default function TelaLogin() {
  const { entrar } = useAutenticacao();
  const { width } = useWindowDimensions();
  const tamCurva = width >= 640 ? 200 : 150;

  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const aoEntrar = async () => {
    setErro('');
    try {
      const u = await entrar(usuario.trim(), senha);
      if (!u) setErro('E-mail ou senha inválidos.');
    } catch (falha) {
      setErro(falha.message || 'Não foi possível conectar ao servidor.');
    }
    // A navegação acontece automaticamente quando o estado de usuário muda
  };

  return (
    <SafeAreaView style={e.raiz}>
      <StatusBar style="dark" />
      <Decoracoes tamanho={tamCurva} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={e.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={e.cartao}>
            <Logo />
            <Text style={e.titulo}>login</Text>

            <Campo
              rotulo="E-mail"
              valor={usuario}
              aoMudar={setUsuario}
              placeholder="email@escola.com"
              tipoTeclado="email-address"
            />
            <Campo
              rotulo="Sua senha"
              valor={senha}
              aoMudar={setSenha}
              segura
              placeholder="Senha"
            />

            {erro ? <Text style={e.erro}>{erro}</Text> : null}

            <Botao
              titulo="Entrar"
              aoPressionar={aoEntrar}
              cor={Cores.primaria}
              style={{ marginTop: 16 }}
            />

            <Text style={e.aviso}>
              O acesso é liberado pela Coordenação ou Administração da sua instituição.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const e = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: Cores.fundo },
  scroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  cartao: { width: '100%', maxWidth: 400, zIndex: 1 },
  titulo: {
    fontSize: 48, fontWeight: '900', color: Cores.texto,
    textAlign: 'center', marginTop: 8, marginBottom: 18, letterSpacing: -1.5,
  },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 8, textAlign: 'center' },
  aviso: { fontSize: 12, color: Cores.textoClaro, marginTop: 16, textAlign: 'center' },
});
