import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, sombra } from '../estilos/tema';
import PressavelAnimado from './PressavelAnimado';

/**
 * Cartão genérico para entidades (instituições, turmas, ações...).
 * Pode funcionar também como "cartão de adicionar" (variante ehAdicionar).
 */
export default function CartaoEntidade({
  icone = 'business-outline',
  titulo,
  subtitulo,
  aoPressionar,
  ehAdicionar = false,
  corBorda,
  emblema,   // texto opcional no canto (ex.: contagem)
  aoEditar,  // função opcional: mostra um botão de editar no canto oposto ao emblema
}) {
  if (ehAdicionar) {
    return (
      <PressavelAnimado style={[e.cartao, e.cartaoAdicionar]} onPress={aoPressionar}>
        <View style={e.adicionarCirculo}>
          <Ionicons name="add" size={28} color={Cores.primaria} />
        </View>
        <Text style={e.titulo}>{titulo || 'Adicionar'}</Text>
        {subtitulo ? <Text style={e.subtitulo}>{subtitulo}</Text> : null}
      </PressavelAnimado>
    );
  }

  return (
    <PressavelAnimado
      style={[e.cartao, corBorda && { borderTopWidth: 4, borderTopColor: corBorda }]}
      onPress={aoPressionar}
    >
      {emblema != null ? (
        <View style={[e.emblema, { backgroundColor: corBorda || Cores.primaria }]}>
          <Text style={e.emblemaTexto}>{emblema}</Text>
        </View>
      ) : null}
      {aoEditar ? (
        <TouchableOpacity
          style={e.botaoEditar}
          onPress={aoEditar}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="create-outline" size={16} color={Cores.textoClaro} />
        </TouchableOpacity>
      ) : null}
      <View style={[e.iconeCirculo, { backgroundColor: (corBorda || Cores.primaria) + '1F' }]}>
        <Ionicons name={icone} size={26} color={corBorda || Cores.primaria} />
      </View>
      <Text style={e.titulo} numberOfLines={2}>{titulo}</Text>
      {subtitulo ? <Text style={e.subtitulo} numberOfLines={2}>{subtitulo}</Text> : null}
    </PressavelAnimado>
  );
}

const e = StyleSheet.create({
  cartao: {
    backgroundColor: Cores.fundo,
    borderRadius: 16,
    padding: 18,
    minHeight: 148,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    ...sombra(3),
  },
  cartaoAdicionar: {
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: Cores.azulClaro,
    backgroundColor: Cores.fundoCartao,
  },
  adicionarCirculo: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: Cores.fundo,
    justifyContent: 'center', alignItems: 'center', marginBottom: 10,
    borderWidth: 1.5, borderColor: Cores.azulClaro, borderStyle: 'dashed',
  },
  emblema: {
    position: 'absolute', top: 10, right: 10,
    minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 7,
    justifyContent: 'center', alignItems: 'center',
  },
  emblemaTexto: { color: Cores.branco, fontWeight: '800', fontSize: 12 },
  botaoEditar: {
    position: 'absolute', top: 10, left: 10,
    width: 26, height: 26, borderRadius: 13,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: Cores.fundoCartao,
  },
  iconeCirculo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  titulo: { fontSize: 15, fontWeight: '800', color: Cores.texto, textAlign: 'center' },
  subtitulo: { fontSize: 12, color: Cores.textoClaro, textAlign: 'center', marginTop: 4 },
});
