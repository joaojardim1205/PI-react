import React, {
  createContext, useContext, useState, useCallback, useRef, useEffect, useMemo,
} from 'react';
import { Animated, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, sombra } from '../estilos/tema';

const ContextoToast = createContext(null);
const DURACAO_MS = 2600;

export function ProvedorToast({ children }) {
  const [toast, setToast] = useState(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef(null);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const esconder = useCallback(() => {
    Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setToast(null));
  }, [anim]);

  const mostrarToast = useCallback((mensagem, tipo = 'sucesso') => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setToast({ mensagem, tipo });
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 6 }).start();
    timeoutRef.current = setTimeout(esconder, DURACAO_MS);
  }, [anim, esconder]);

  // Valor estável: mostrar um aviso não faz as telas que usam useToast() re-renderizarem.
  const valor = useMemo(() => ({ mostrarToast }), [mostrarToast]);
  const corFundo = toast?.tipo === 'erro' ? Cores.perigo : Cores.primaria;
  const icone = toast?.tipo === 'erro' ? 'alert-circle-outline' : 'checkmark-circle-outline';

  return (
    <ContextoToast.Provider value={valor}>
      {children}
      {toast ? (
        <Animated.View
          style={[
            e.toast,
            { backgroundColor: corFundo },
            {
              opacity: anim,
              transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
            },
          ]}
          pointerEvents="box-none"
        >
          <Pressable style={e.conteudo} onPress={esconder}>
            <Ionicons name={icone} size={18} color={Cores.branco} />
            <Text style={e.texto} numberOfLines={2}>{toast.mensagem}</Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </ContextoToast.Provider>
  );
}

export function useToast() {
  const contexto = useContext(ContextoToast);
  if (!contexto) throw new Error('useToast deve ser usado dentro de ProvedorToast');
  return contexto;
}

const e = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 100, // acima da barra de abas
    borderRadius: 12,
    zIndex: 999,
    ...sombra(6),
  },
  conteudo: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 13, paddingHorizontal: 16,
  },
  texto: { flex: 1, color: Cores.branco, fontSize: 14, fontWeight: '700' },
});
