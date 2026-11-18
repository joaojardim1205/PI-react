import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, Pressable,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import {
  Cores, Espaco, Raio, Texto, corPorPapel, comAlfa,
} from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import { useDados } from '../contextos/ContextoDados';
import Logo from './Logo';

/**
 * Volta uma tela; se não houver para onde voltar (ex.: app reaberto direto numa
 * tela de detalhe), vai para "/", que leva à tela inicial do perfil.
 */
export function useVoltar() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

/**
 * Esqueleto de toda tela autenticada: cabeçalho (voltar, título, ações), conteúdo
 * rolável com "puxar para atualizar", spinner no primeiro carregamento e aviso de erro.
 *
 * acoes: [{ icone, aoPressionar, rotulo }] — botões redondos à direita do título
 *        (só aparecem depois do primeiro carregamento, quando os dados já existem).
 * rodape: elemento fixo abaixo do conteúdo (ex.: botão Salvar).
 * logo: mostra o logo antes do título (telas iniciais de cada perfil; some quando há "voltar").
 */
export default function Tela({
  children,
  titulo,
  subtitulo,
  podeVoltar,
  aoVoltar,
  acoes = [],
  rodape,
  semScroll = false,
  logo = false,
}) {
  const router = useRouter();
  const caminho = usePathname();
  const voltar = useVoltar();
  const { usuario } = useAutenticacao();
  const { carregandoInicial, erroDados, recarregarDados } = useDados();
  const [atualizando, setAtualizando] = useState(false);
  const cor = corPorPapel(usuario?.papel);
  // A administração entra na área da coordenação: ali sempre há como voltar
  // (sem histórico, useVoltar leva a "/", que abre o painel da administração).
  const naCoordenacaoComoAdmin = usuario?.papel === 'admin' && caminho?.startsWith('/coordenacao');
  const mostrarVoltar = podeVoltar ?? (router.canGoBack() || naCoordenacaoComoAdmin);

  const atualizar = async () => {
    setAtualizando(true);
    try { await recarregarDados(); } catch (_) { /* o aviso de erro já aparece */ } finally { setAtualizando(false); }
  };

  const conteudo = carregandoInicial ? (
    <View style={e.centro}><ActivityIndicator size="large" color={cor} /></View>
  ) : semScroll ? (
    <View style={e.semScroll}>{children}</View>
  ) : (
    <ScrollView
      style={e.flex}
      contentContainerStyle={e.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} tintColor={cor} colors={[cor]} />}
    >
      {children}
    </ScrollView>
  );

  return (
    <SafeAreaView style={e.raiz} edges={['top']}>
      <KeyboardAvoidingView style={e.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={e.cabecalho}>
          {mostrarVoltar ? (
            <Pressable
              onPress={aoVoltar || voltar}
              style={({ pressed }) => [e.botaoCabecalho, pressed && e.pressionado]}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <Ionicons name="chevron-back" size={24} color={Cores.texto} />
            </Pressable>
          ) : logo ? <Logo tamanho={40} /> : null}
          <View style={e.flex}>
            <Text style={e.titulo} numberOfLines={1}>{titulo}</Text>
            {subtitulo ? <Text style={e.subtitulo} numberOfLines={2}>{subtitulo}</Text> : null}
          </View>
          {carregandoInicial ? null : acoes.map((acao) => (
            <Pressable
              key={acao.icone}
              onPress={acao.aoPressionar}
              style={({ pressed }) => [e.botaoCabecalho, { backgroundColor: comAlfa(cor, 0.1) }, pressed && e.pressionado]}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={acao.rotulo}
            >
              <Ionicons name={acao.icone} size={21} color={cor} />
            </Pressable>
          ))}
        </View>

        {erroDados ? (
          <Pressable style={e.aviso} onPress={atualizar}>
            <Ionicons name="cloud-offline-outline" size={18} color={Cores.perigo} />
            <Text style={e.avisoTexto} numberOfLines={2}>{erroDados}</Text>
            <Text style={e.avisoLink}>Tentar de novo</Text>
          </Pressable>
        ) : null}

        {conteudo}
        {rodape && !carregandoInicial ? <View style={e.rodape}>{rodape}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const e = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: Cores.fundo },
  flex: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  semScroll: { flex: 1, paddingHorizontal: Espaco.lg },
  scroll: { paddingHorizontal: Espaco.lg, paddingTop: Espaco.sm, paddingBottom: 40, gap: Espaco.md },
  cabecalho: {
    flexDirection: 'row', alignItems: 'center', gap: Espaco.sm,
    paddingHorizontal: Espaco.lg, paddingTop: Espaco.sm, paddingBottom: Espaco.md,
  },
  botaoCabecalho: {
    width: 40, height: 40, borderRadius: Raio.total,
    justifyContent: 'center', alignItems: 'center', backgroundColor: Cores.superficie,
  },
  pressionado: { opacity: 0.6 },
  titulo: Texto.titulo,
  subtitulo: { ...Texto.legenda, marginTop: 2 },
  aviso: {
    flexDirection: 'row', alignItems: 'center', gap: Espaco.sm,
    marginHorizontal: Espaco.lg, marginBottom: Espaco.sm, padding: Espaco.md,
    borderRadius: Raio.md, backgroundColor: comAlfa(Cores.perigo, 0.1),
  },
  avisoTexto: { flex: 1, fontSize: 13, color: Cores.perigo, fontWeight: '600' },
  avisoLink: { fontSize: 13, color: Cores.perigo, fontWeight: '800' },
  rodape: {
    padding: Espaco.lg, paddingBottom: Espaco.md, backgroundColor: Cores.superficie,
    borderTopWidth: 1, borderTopColor: Cores.bordaSuave,
  },
});
