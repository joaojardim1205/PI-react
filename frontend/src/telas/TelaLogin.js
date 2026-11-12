import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Cores, Espaco, Raio, sombra } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import { obterUrlServidor, definirUrlServidor } from '../servicos/api';
import Campo from '../componentes/Campo';
import Botao from '../componentes/Botao';
import ModalFormulario from '../componentes/ModalFormulario';

const CHAVE_ULTIMO_EMAIL = 'easyclass:ultimoEmail';
const TEXTO_SOBRE_MARCA = 'rgba(255,255,255,0.75)';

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
  const [servidor, setServidor] = useState('');
  const [editandoServidor, setEditandoServidor] = useState(false);
  const [novoServidor, setNovoServidor] = useState('');
  const campoSenha = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE_ULTIMO_EMAIL).then((salvo) => { if (salvo) setEmail(salvo); }).catch(() => {});
    obterUrlServidor().then(setServidor);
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
        ? 'Sem conexão com o servidor. Confira se o celular está no mesmo Wi-Fi do computador e o endereço abaixo.'
        : falha.message || 'Não foi possível entrar.');
    } finally {
      setCarregando(false);
    }
  };

  const salvarServidor = async () => {
    setServidor(await definirUrlServidor(novoServidor));
    setEditandoServidor(false);
    setErro('');
  };

  return (
    <SafeAreaView style={e.raiz}>
      <KeyboardAvoidingView style={e.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={e.scroll} keyboardShouldPersistTaps="handled">
          <View style={e.marca}>
            <View style={e.logo}>
              <Ionicons name="school" size={38} color={Cores.branco} />
            </View>
            <Text style={e.nome}>Easy Class</Text>
            <Text style={e.slogan}>Menos burocracia, mais tempo para ensinar.</Text>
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

          <Pressable
            style={e.servidor}
            onPress={() => { setNovoServidor(servidor.replace(/^https?:\/\//, '')); setEditandoServidor(true); }}
            accessibilityRole="button"
            accessibilityLabel="Configurar endereço do servidor"
          >
            <Ionicons name="server-outline" size={15} color={TEXTO_SOBRE_MARCA} />
            <Text style={e.servidorTexto} numberOfLines={1}>Servidor: {servidor.replace(/^https?:\/\//, '')}</Text>
            <Ionicons name="create-outline" size={15} color={TEXTO_SOBRE_MARCA} />
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <ModalFormulario
        visivel={editandoServidor}
        aoFechar={() => setEditandoServidor(false)}
        titulo="Endereço do servidor"
        rodape={<Botao titulo="Salvar" icone="checkmark" aoPressionar={salvarServidor} />}
      >
        <Text style={e.explicacao}>
          O app descobre o servidor sozinho quando aberto pelo Expo Go. Se não conectar, digite o IP do
          computador onde a API está rodando (veja com “ipconfig” ou “ip addr”). Deixe em branco para voltar ao automático.
        </Text>
        <Campo
          rotulo="IP e porta"
          valor={novoServidor}
          aoMudar={setNovoServidor}
          placeholder="192.168.0.10:3333"
          autoCapitalize="none"
          autoCorrect={false}
          tipoTeclado="url"
        />
      </ModalFormulario>
    </SafeAreaView>
  );
}

const e = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: Cores.primaria },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Espaco.xl },
  marca: { alignItems: 'center', marginBottom: Espaco.xl },
  logo: {
    width: 76, height: 76, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)', marginBottom: Espaco.md,
  },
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
  servidor: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginTop: Espaco.xl, paddingVertical: Espaco.sm,
  },
  servidorTexto: { fontSize: 13, color: TEXTO_SOBRE_MARCA, maxWidth: '80%' },
  explicacao: { fontSize: 14, color: Cores.textoClaro, lineHeight: 20, marginBottom: Espaco.lg },
});
