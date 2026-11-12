import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, comAlfa } from '../estilos/tema';

function iniciaisDe(nome = '') {
  const partes = String(nome).trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toUpperCase();
}

// Círculo com as iniciais do nome ou um ícone, em tom suave da cor informada.
export default function Avatar({ nome, icone, tamanho = 44, cor = Cores.primaria }) {
  return (
    <View
      style={[e.avatar, {
        width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: comAlfa(cor, 0.14),
      }]}
    >
      {icone ? (
        <Ionicons name={icone} size={tamanho * 0.48} color={cor} />
      ) : (
        <Text style={[e.texto, { color: cor, fontSize: tamanho * 0.36 }]}>{iniciaisDe(nome)}</Text>
      )}
    </View>
  );
}

const e = StyleSheet.create({
  avatar: { justifyContent: 'center', alignItems: 'center' },
  texto: { fontWeight: '800' },
});
