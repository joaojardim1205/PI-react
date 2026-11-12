import React from 'react';
import {
  Pressable, Text, View, StyleSheet, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, Espaco, Raio, comAlfa } from '../estilos/tema';

/**
 * Botão padrão. variante: 'primario' | 'secundario' | 'perigo' | 'fantasma'.
 * `cor` troca a cor principal (ex.: cor do papel do usuário).
 */
export default function Botao({
  titulo,
  aoPressionar,
  variante = 'primario',
  icone,
  cor = Cores.primaria,
  desabilitado = false,
  carregando = false,
  compacto = false,
  style,
}) {
  const bloqueado = desabilitado || carregando;
  const principal = variante === 'perigo' ? Cores.perigo : cor;
  const solido = variante === 'primario' || variante === 'perigo';
  const fundo = solido ? principal : variante === 'secundario' ? comAlfa(principal, 0.1) : 'transparent';
  const corTexto = solido ? Cores.branco : principal;

  return (
    <Pressable
      onPress={bloqueado ? undefined : aoPressionar}
      disabled={bloqueado}
      accessibilityRole="button"
      accessibilityState={{ disabled: bloqueado, busy: carregando }}
      style={({ pressed }) => [
        e.base,
        compacto && e.compacto,
        { backgroundColor: fundo },
        bloqueado && e.bloqueado,
        pressed && e.pressionado,
        style,
      ]}
    >
      {carregando ? (
        <ActivityIndicator size="small" color={corTexto} />
      ) : (
        <View style={e.conteudo}>
          {icone ? <Ionicons name={icone} size={compacto ? 16 : 19} color={corTexto} /> : null}
          {titulo ? <Text style={[e.texto, compacto && e.textoCompacto, { color: corTexto }]}>{titulo}</Text> : null}
        </View>
      )}
    </Pressable>
  );
}

const e = StyleSheet.create({
  base: {
    minHeight: 50, paddingHorizontal: Espaco.xl, borderRadius: Raio.md,
    alignItems: 'center', justifyContent: 'center',
  },
  compacto: { minHeight: 38, paddingHorizontal: Espaco.md, borderRadius: Raio.sm },
  conteudo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Espaco.sm },
  texto: { fontSize: 16, fontWeight: '700' },
  textoCompacto: { fontSize: 14 },
  bloqueado: { opacity: 0.45 },
  pressionado: { opacity: 0.8 },
});
