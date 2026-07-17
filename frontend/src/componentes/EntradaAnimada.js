import React, { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

/**
 * EntradaAnimada — anima a entrada de um elemento (fade + slide para cima).
 * Use `indice` para criar um efeito escalonado em listas (stagger).
 */
export default function EntradaAnimada({ children, indice = 0, deslocamento = 14, style }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 380,
      delay: Math.min(indice * 60, 400),
      useNativeDriver: true,
    }).start();
  }, [anim, indice]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: anim,
          transform: [
            { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [deslocamento, 0] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
