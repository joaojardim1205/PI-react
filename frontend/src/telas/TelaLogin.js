import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Cores, Espaco, Raio, comAlfa, sombra,
} from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import Campo from '../componentes/Campo';
import Botao from '../componentes/Botao';
import Logo from '../componentes/Logo';

const CHAVE_ULTIMO_EMAIL = 'easyclass:ultimoEmail';
const TEXTO_SOBRE_MARCA = Cores.branco;

/**
 * Login único para todos os perfis: o servidor diz quem é professor,
 * coordenação ou administração e o app abre a área certa sozinho.
 */
export default function TelaLogin() {
  const { entrar } = useAutenticacao();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const campoSenha = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE_ULTIMO_EMAIL).then((salvo) => { if (salvo) setEmail(salvo); }).catch(() => {});
  }, []);

  const fazerLogin = async () => {
    if (!email.trim() || !senha) { setErro('Informe e-mail e senha.'); return; }
    setErro('');
    setCarregando(true);
    try {
      const usuario = await entrar(email, senha);
      if (!usuario) { setErro('E-mail ou senha incorretos.'); return; }
      AsyncStorage.setItem(CHAVE_ULTIMO_EMAIL, email.trim().toLowerCase()).catch(() => {});
    } catch (falha) {
      setErro(falha.semConexao
        ? 'Não foi possível conectar. Verifique sua internet e tente novamente.'
        : falha.message || 'Não foi possível entrar.');
    } finally {
      setCarregando(false);
    }
  };


  return (
    <SafeAreaView style={e.raiz}>
      {/* Bolhas coloridas de fundo (decorativas). */}
      <View style={[e.bolha, e.bolha1]} />
      <View style={[e.bolha, e.bolha2]} />
      <View style={[e.bolha, e.bolha3]} />
      <KeyboardAvoidingView style={e.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={e.scroll} keyboardShouldPersistTaps="handled">
          <View style={e.marca}>
            <Logo tamanho={96} style={e.logo} />
            <Text style={e.nome}>Easy Class</Text>
            <Text style={e.slogan}>Menos burocracia, mais tempo para ensinar.</Text>
            <View style={e.perfis}>
              {[
                { rotulo: 'Professores', icone: 'easel', cor: Cores.amarelo },
                { rotulo: 'Coordenação', icone: 'clipboard', cor: Cores.rosa },
                { rotulo: 'Administração', icone: 'business', cor: Cores.azul },
              ].map((p) => (
                <View key={p.rotulo} style={e.perfil}>
                  <Ionicons name={p.icone} size={13} color={p.cor} />
                  <Text style={e.perfilTexto}>{p.rotulo}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={e.cartao}>
            <Text style={e.titulo}>Entrar</Text>
            <Text style={e.subtitulo}>Use o e-mail cadastrado pela sua escola.</Text>

            <Campo
              rotulo="E-mail"
              valor={email}
              aoMudar={(v) => { setEmail(v); setErro(''); }}
              placeholder="voce@escola.com"
              tipoTeclado="email-address"
              icone="mail-outline"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="username"
              returnKeyType="next"
              onSubmitEditing={() => campoSenha.current?.focus()}
            />
            <Campo
              ref={campoSenha}
              rotulo="Senha"
              valor={senha}
              aoMudar={(v) => { setSenha(v); setErro(''); }}
              placeholder="Sua senha"
              segura
              icone="lock-closed-outline"
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={fazerLogin}
            />

            {erro ? (
              <View style={e.erro} accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle" size={18} color={Cores.perigo} />
                <Text style={e.erroTexto}>{erro}</Text>
              </View>
            ) : null}

            <Botao titulo="Entrar" icone="log-in-outline" carregando={carregando} aoPressionar={fazerLogin} />
            <Text style={e.ajuda}>Esqueceu a senha? Peça à coordenação da sua escola para redefini-la.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const e = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: Cores.primaria, overflow: 'hidden' },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Espaco.xl },
  marca: { alignItems: 'center', marginBottom: Espaco.xl },
  logo: { marginBottom: Espaco.md, borderRadius: 24, ...sombra(6) },
  bolha: { position: 'absolute', borderRadius: Raio.total, pointerEvents: 'none' },
  bolha1: { width: 260, height: 260, top: -90, right: -90, backgroundColor: comAlfa(Cores.amarelo, 0.22) },
  bolha2: { width: 200, height: 200, bottom: -60, left: -70, backgroundColor: comAlfa(Cores.azul, 0.3) },
  bolha3: { width: 90, height: 90, top: '38%', left: -30, backgroundColor: comAlfa(Cores.rosa, 0.28) },
  perfis: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: Espaco.md },
  perfil: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: Raio.total, backgroundColor: 'rgba(0,0,0,0.18)',
  },
  perfilTexto: { fontSize: 12, fontWeight: '700', color: Cores.branco },
  nome: { fontSize: 30, fontWeight: '900', color: Cores.branco, letterSpacing: -0.5 },
  slogan: { fontSize: 15, color: TEXTO_SOBRE_MARCA, marginTop: 4, textAlign: 'center' },
  cartao: { backgroundColor: Cores.superficie, borderRadius: Raio.xl, padding: Espaco.xl, ...sombra(6) },
  titulo: { fontSize: 22, fontWeight: '800', color: Cores.texto },
  subtitulo: { fontSize: 14, color: Cores.textoClaro, marginTop: 4, marginBottom: Espaco.lg },
  erro: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Espaco.sm, marginBottom: Espaco.md,
    padding: Espaco.md, borderRadius: Raio.md, backgroundColor: '#FBEAEA',
  },
  erroTexto: { flex: 1, fontSize: 14, color: Cores.perigo, fontWeight: '600', lineHeight: 19 },
  ajuda: { fontSize: 13, color: Cores.textoClaro, textAlign: 'center', marginTop: Espaco.md, lineHeight: 18 },
});
