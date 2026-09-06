import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Cores, sombra, corPorPapel, Pontos } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import { useDados } from '../contextos/ContextoDados';
import BarraLateral from './BarraLateral';
import PressavelAnimado from './PressavelAnimado';

/**
 * Layout padrão das telas autenticadas.
 * Composição: BarraLateral (lateral em telas largas, inferior no celular)
 * + conteúdo com cabeçalho opcional. Também cuida do carregamento inicial
 * dos dados (spinner de tela cheia só na primeira vez), de um aviso de erro
 * não-bloqueante, e de pull-to-refresh opcional via `aoAtualizar`.
 */
export default function LayoutApp({
  children,
  titulo,
  subtitulo,
  podeVoltar = false,
  acaoDireita,   // { icone, aoPressionar }  — botão extra no cabeçalho
  semScroll = false,
  onVoltarPersonalizado, // sobrescreve o comportamento padrão de voltar
  aoAtualizar, // função assíncrona chamada no pull-to-refresh (ex: recarregarDados)
}) {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const { carregandoInicial, erroDados, recarregarDados } = useDados();
  const { width } = useWindowDimensions();
  const [atualizando, setAtualizando] = useState(false);
  const corTema = corPorPapel(usuario?.papel);
  const aoVoltar = onVoltarPersonalizado || (() => router.back());
  const compacto = width < Pontos.movel;

  const executarAtualizar = async () => {
    if (!aoAtualizar) return;
    setAtualizando(true);
    try { await aoAtualizar(); } finally { setAtualizando(false); }
  };

  const Conteudo = semScroll ? View : ScrollView;
  const propsConteudo = semScroll
    ? { style: { flex: 1 } }
    : {
        contentContainerStyle: e.scroll,
        showsVerticalScrollIndicator: false,
        style: { flex: 1 },
        refreshControl: aoAtualizar ? (
          <RefreshControl refreshing={atualizando} onRefresh={executarAtualizar} tintColor={corTema} colors={[corTema]} />
        ) : undefined,
      };

  return (
    <SafeAreaView style={[e.raiz, { backgroundColor: corTema }]} edges={['top', 'bottom']}>
      <View style={[e.linhaPrincipal, compacto && e.colunaPrincipal]}>
        {!compacto && <BarraLateral />}
        <View style={[e.areaConteudo, compacto && e.areaConteudoCompacta]}>
          {(titulo || podeVoltar) && (
            <View style={e.cabecalho}>
              {podeVoltar && (
                <PressavelAnimado
                  onPress={aoVoltar}
                  style={[e.botaoVoltar, { borderColor: corTema + '33' }]}
                >
                  <Ionicons name="arrow-back" size={22} color={corTema} />
                </PressavelAnimado>
              )}
              <View style={{ flex: 1 }}>
                {titulo ? <Text style={e.titulo}>{titulo}</Text> : null}
                {subtitulo ? <Text style={e.subtitulo}>{subtitulo}</Text> : null}
              </View>
              {acaoDireita && (
                <PressavelAnimado
                  onPress={acaoDireita.aoPressionar}
                  style={[e.acaoDireita, { backgroundColor: corTema }]}
                >
                  <Ionicons name={acaoDireita.icone} size={22} color={Cores.branco} />
                </PressavelAnimado>
              )}
            </View>
          )}

          {carregandoInicial ? (
            <View style={e.carregandoInicial}>
              <ActivityIndicator size="large" color={corTema} />
            </View>
          ) : (
            <>
              {erroDados ? (
                <View style={e.avisoErro}>
                  <Ionicons name="cloud-offline-outline" size={16} color={Cores.perigo} />
                  <Text style={e.avisoErroTexto} numberOfLines={2}>{erroDados}</Text>
                  <Text style={e.avisoErroLink} onPress={recarregarDados}>Tentar novamente</Text>
                </View>
              ) : null}
              <Conteudo {...propsConteudo}>{children}</Conteudo>
            </>
          )}
        </View>
        {compacto && <BarraLateral />}
      </View>
    </SafeAreaView>
  );
}

const e = StyleSheet.create({
  raiz: { flex: 1 },
  linhaPrincipal: { flex: 1, flexDirection: 'row' },
  colunaPrincipal: { flexDirection: 'column' },
  areaConteudo: {
    flex: 1,
    backgroundColor: Cores.fundoApp,
    borderTopLeftRadius: 22,
    borderBottomLeftRadius: 22,
    overflow: 'hidden',
  },
  areaConteudoCompacta: {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  carregandoInicial: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  avisoErro: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Cores.perigo + '18', paddingVertical: 10, paddingHorizontal: 18,
  },
  avisoErroTexto: { flex: 1, fontSize: 12, color: Cores.perigo, fontWeight: '600' },
  avisoErroLink: { fontSize: 12, color: Cores.perigo, fontWeight: '800', textDecorationLine: 'underline' },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 8,
    gap: 10,
  },
  botaoVoltar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Cores.fundo,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    ...sombra(2),
  },
  titulo: { fontSize: 23, fontWeight: '900', color: Cores.texto, letterSpacing: -0.5 },
  subtitulo: { fontSize: 13, color: Cores.textoClaro, marginTop: 2, lineHeight: 18 },
  acaoDireita: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    ...sombra(3),
  },
  scroll: { padding: 18, paddingBottom: 50 },
});
