import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, sombra } from '../estilos/tema';
import PressavelAnimado from './PressavelAnimado';

/**
 * Linha de lista clicável com avatar, informações e elementos à direita.
 */
export default function LinhaLista({
  iniciais,
  iconeAvatar,
  corAvatar = Cores.primaria,
  titulo,
  subtitulo,
  direita,      // componente customizado à direita
  aoPressionar,
  mostrarSeta = true,
}) {
  const conteudo = (
    <>
      <View style={[e.avatar, { backgroundColor: corAvatar }]}>
        {iniciais ? (
          <Text style={e.iniciais}>{iniciais}</Text>
        ) : (
          <Ionicons name={iconeAvatar || 'person'} size={22} color={Cores.branco} />
        )}
      </View>
      <View style={e.info}>
        <Text style={e.titulo} numberOfLines={1}>{titulo}</Text>
        {subtitulo ? <Text style={e.subtitulo} numberOfLines={2}>{subtitulo}</Text> : null}
      </View>
      {direita}
      {mostrarSeta && aoPressionar ? (
        <Ionicons name="chevron-forward" size={20} color={Cores.textoClaro} style={{ marginLeft: 6 }} />
      ) : null}
    </>
  );

  if (aoPressionar) {
    return (
      <PressavelAnimado style={e.linha} onPress={aoPressionar} escala={0.98}>
        {conteudo}
      </PressavelAnimado>
    );
  }
  return <View style={e.linha}>{conteudo}</View>;
}

const e = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.fundo,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    ...sombra(2),
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iniciais: { color: Cores.branco, fontWeight: '800', fontSize: 15 },
  info: { flex: 1, marginLeft: 12 },
  titulo: { fontSize: 15, fontWeight: '700', color: Cores.texto },
  subtitulo: { fontSize: 12, color: Cores.textoClaro, marginTop: 2 },
});
