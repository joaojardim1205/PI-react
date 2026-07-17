import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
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
 * Tela de Login.
 * Suporta dois perfis: Professor e Coordenador (ADM).
 *
 * Credenciais iniciais criadas pelo script do banco:
 *   Professor: professor@easyclass.com / 123456
 *   ADM:       admin@easyclass.com / 123456
 */
export default function TelaLogin({ navigation }) {
  const { entrar } = useAutenticacao();
  const { width } = useWindowDimensions();
  const tamCurva = width >= 640 ? 200 : 150;

  const [papel, setPapel] = useState('professor'); // 'professor' | 'admin'
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const aoEntrar = async () => {
    setErro('');
    try {
      const u = await entrar(usuario.trim(), senha, papel);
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

            {/* Abas de papel */}
            <View style={e.abas}>
              <TouchableOpacity
                style={[e.aba, papel === 'professor' && { backgroundColor: Cores.primaria }]}
                onPress={() => setPapel('professor')}
                activeOpacity={0.8}
              >
                <Text style={[e.abaTexto, papel === 'professor' && e.abaTextoAtivo]}>Professor</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[e.aba, papel === 'admin' && { backgroundColor: Cores.sidebarAdmin }]}
                onPress={() => setPapel('admin')}
                activeOpacity={0.8}
              >
                <Text style={[e.abaTexto, papel === 'admin' && e.abaTextoAtivo]}>Coordenador</Text>
              </TouchableOpacity>
            </View>

            <Campo
              rotulo={papel === 'admin' ? 'E-mail do Coordenador' : 'E-mail do Professor'}
              valor={usuario}
              aoMudar={setUsuario}
              placeholder="email@escola.com"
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
              titulo={papel === 'admin' ? 'Entrar como Coordenador' : 'Entrar'}
              aoPressionar={aoEntrar}
              cor={papel === 'admin' ? Cores.sidebarAdmin : Cores.primaria}
              style={{ marginTop: 16 }}
            />

            <Text style={e.aviso}>
              O cadastro de professores é feito pela Coordenação.
            </Text>

            <View style={e.credenciais}>
              <Text style={e.credTitulo}>Credenciais de teste:</Text>
              <Text style={e.credTexto}>Professor: professor@easyclass.com / 123456</Text>
              <Text style={e.credTexto}>Coordenador: admin@easyclass.com / 123456</Text>
            </View>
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
  abas: {
    flexDirection: 'row',
    backgroundColor: Cores.fundoInput,
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
  },
  aba: { flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  abaAtiva: { backgroundColor: Cores.primaria },
  abaTexto: { fontSize: 13, fontWeight: '700', color: Cores.textoClaro },
  abaTextoAtivo: { color: Cores.branco },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 8, textAlign: 'center' },
  aviso: { fontSize: 12, color: Cores.textoClaro, marginTop: 16, textAlign: 'center' },
  credenciais: {
    marginTop: 20, padding: 12, backgroundColor: Cores.fundoCartao, borderRadius: 10,
  },
  credTitulo: { color: Cores.primaria, fontWeight: '700', fontSize: 12, marginBottom: 4 },
  credTexto: { fontSize: 12, color: Cores.textoClaro },
});
