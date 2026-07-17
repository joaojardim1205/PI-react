import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Cores, sombra } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import BarraLateral from './BarraLateral';
import PressavelAnimado from './PressavelAnimado';

/**
 * Layout padrão das telas autenticadas.
 * Composição: BarraLateral (esquerda) + conteúdo com cabeçalho opcional.
 */
export default function LayoutApp({
  children,
  titulo,
  subtitulo,
  podeVoltar = false,
  acaoDireita,   // { icone, aoPressionar }  — botão extra no cabeçalho
  semScroll = false,
  onVoltarPersonalizado, // sobrescreve o comportamento padrão de voltar
}) {
  const navegacao = useNavigation();
  const { usuario } = useAutenticacao();
  const ehAdmin = usuario?.papel === 'admin';
  const corTema = ehAdmin ? Cores.sidebarAdmin : Cores.primaria;
  const aoVoltar = onVoltarPersonalizado || (() => navegacao.goBack());

  const Conteudo = semScroll ? View : ScrollView;
  const propsConteudo = semScroll
    ? { style: { flex: 1 } }
    : { contentContainerStyle: e.scroll, showsVerticalScrollIndicator: false, style: { flex: 1 } };

  return (
    <SafeAreaView style={[e.raiz, { backgroundColor: corTema }]} edges={['top', 'bottom']}>
      <View style={e.linhaPrincipal}>
        <BarraLateral />
        <View style={e.areaConteudo}>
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
          <Conteudo {...propsConteudo}>{children}</Conteudo>
        </View>
      </View>
    </SafeAreaView>
  );
}

const e = StyleSheet.create({
  raiz: { flex: 1 },
  linhaPrincipal: { flex: 1, flexDirection: 'row' },
  areaConteudo: {
    flex: 1,
    backgroundColor: Cores.fundoApp,
    borderTopLeftRadius: 22,
    borderBottomLeftRadius: 22,
    overflow: 'hidden',
  },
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
