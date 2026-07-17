import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

/**
 * Wrapper de toque com micro-animação de "press" (escala + opacidade).
 * Dá reatividade tátil a cartões e botões em toda a aplicação.
 */
export default function PressavelAnimado({
  children,
  onPress,
  style,
  escala = 0.96,
  desabilitado = false,
  ...resto
}) {
  const anim = useRef(new Animated.Value(1)).current;

  const animar = (para) => {
    Animated.spring(anim, {
      toValue: para,
      useNativeDriver: true,
      speed: 50,
      bounciness: 6,
    }).start();
  };

  return (
    <Pressable
      onPress={desabilitado ? undefined : onPress}
      onPressIn={() => !desabilitado && animar(escala)}
      onPressOut={() => !desabilitado && animar(1)}
      disabled={desabilitado}
      {...resto}
    >
      <Animated.View style={[style, { transform: [{ scale: anim }], opacity: desabilitado ? 0.5 : 1 }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
