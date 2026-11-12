import React from 'react';
import {
  Modal, View, Text, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Cores, Espaco, Raio } from '../estilos/tema';

/**
 * Folha que sobe da parte de baixo da tela, para formulários e menus.
 * `rodape` fica fixo (ex.: botão Salvar) enquanto o conteúdo rola.
 */
export default function ModalFormulario({
  visivel, aoFechar, titulo, children, rodape,
}) {
  const margens = useSafeAreaInsets();
  return (
    <Modal visible={visivel} transparent animationType="slide" onRequestClose={aoFechar} statusBarTranslucent>
      <KeyboardAvoidingView style={e.fundo} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={e.areaFechar} onPress={aoFechar} accessibilityLabel="Fechar" />
        <View style={[e.folha, { paddingBottom: Math.max(margens.bottom, Espaco.lg) }]}>
          <View style={e.alca} />
          <View style={e.cabecalho}>
            <Text style={e.titulo} numberOfLines={1}>{titulo}</Text>
            <Pressable onPress={aoFechar} hitSlop={10} style={e.fechar} accessibilityLabel="Fechar">
              <Ionicons name="close" size={22} color={Cores.textoClaro} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={e.conteudo}>
            {children}
          </ScrollView>
          {rodape ? <View style={e.rodape}>{rodape}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/**
 * Menu de ações (ex.: ao segurar um item): [{ rotulo, icone, aoPressionar, perigo }].
 */
export function MenuAcoes({ visivel, aoFechar, titulo, acoes }) {
  return (
    <ModalFormulario visivel={visivel} aoFechar={aoFechar} titulo={titulo}>
      {acoes.filter(Boolean).map((acao) => (
        <Pressable
          key={acao.rotulo}
          onPress={() => { aoFechar(); acao.aoPressionar(); }}
          style={({ pressed }) => [e.acao, pressed && { backgroundColor: Cores.fundo }]}
          accessibilityRole="button"
        >
          <Ionicons name={acao.icone} size={22} color={acao.perigo ? Cores.perigo : Cores.texto} />
          <Text style={[e.acaoTexto, acao.perigo && { color: Cores.perigo }]}>{acao.rotulo}</Text>
        </Pressable>
      ))}
    </ModalFormulario>
  );
}

const e = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'flex-end', backgroundColor: Cores.sobreposicao },
  areaFechar: { flex: 1 },
  folha: {
    maxHeight: '90%', backgroundColor: Cores.superficie,
    borderTopLeftRadius: Raio.xl, borderTopRightRadius: Raio.xl,
  },
  alca: {
    alignSelf: 'center', width: 40, height: 5, borderRadius: 3,
    backgroundColor: Cores.borda, marginTop: Espaco.sm,
  },
  cabecalho: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Espaco.xl, paddingTop: Espaco.md, paddingBottom: Espaco.sm,
  },
  titulo: { flex: 1, fontSize: 19, fontWeight: '800', color: Cores.texto },
  fechar: { padding: 4 },
  conteudo: { paddingHorizontal: Espaco.xl, paddingTop: Espaco.sm, paddingBottom: Espaco.lg },
  rodape: { paddingHorizontal: Espaco.xl, paddingTop: Espaco.sm },
  acao: {
    flexDirection: 'row', alignItems: 'center', gap: Espaco.lg,
    paddingVertical: Espaco.lg, paddingHorizontal: Espaco.sm, borderRadius: Raio.md,
  },
  acaoTexto: { fontSize: 16, fontWeight: '600', color: Cores.texto },
});
