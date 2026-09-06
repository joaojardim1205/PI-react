import React, { useRef } from 'react';
import { Animated, Pressable, Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, sombra } from '../estilos/tema';

/**
 * Botão reutilizável com micro-animação de toque.
 * variante: 'primario' | 'contorno' | 'perigo' | 'sucesso'
 */
export default function Botao({
  titulo,
  aoPressionar,
  variante = 'primario',
  icone,
  cor,            // sobrescreve a cor do botão primário
  style,
  textoStyle,
  desabilitado = false,
  carregando = false,
}) {
  const anim = useRef(new Animated.Value(1)).current;
  const animar = (para) =>
    Animated.spring(anim, { toValue: para, useNativeDriver: true, speed: 50, bounciness: 4 }).start();

  const bloqueado = desabilitado || carregando;

  const corFundo =
    variante === 'primario' ? (cor || Cores.primaria) :
    variante === 'sucesso'  ? Cores.verde :
    'transparent';

  const corBorda =
    variante === 'primario' ? (cor || Cores.primaria) :
    variante === 'sucesso'  ? Cores.verde :
    variante === 'perigo'   ? Cores.perigo :
    Cores.borda;

  const corTexto =
    variante === 'primario' || variante === 'sucesso' ? Cores.branco :
    variante === 'perigo'   ? Cores.perigo :
    Cores.texto;

  const ehSolido = variante === 'primario' || variante === 'sucesso';

  return (
    <Pressable
      onPress={bloqueado ? undefined : aoPressionar}
      onPressIn={() => !bloqueado && animar(0.95)}
      onPressOut={() => !bloqueado && animar(1)}
      disabled={bloqueado}
      style={style}
    >
      <Animated.View
        style={[
          e.base,
          { backgroundColor: corFundo, borderColor: corBorda },
          ehSolido && sombra(3),
          bloqueado && { opacity: 0.5 },
          { transform: [{ scale: anim }] },
        ]}
      >
        {carregando ? (
          <ActivityIndicator size="small" color={corTexto} />
        ) : (
          <View style={e.conteudo}>
            {icone ? <Ionicons name={icone} size={17} color={corTexto} style={{ marginRight: 7 }} /> : null}
            <Text style={[e.texto, { color: corTexto }, textoStyle]}>{titulo}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const e = StyleSheet.create({
  base: {
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  conteudo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  texto: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
});
