import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, Espaco, Raio } from '../estilos/tema';
import Botao from './Botao';

// Mensagem amigável para listas vazias, com ação opcional { titulo, aoPressionar, icone }.
export default function EstadoVazio({ icone = 'file-tray-outline', titulo, mensagem, acao }) {
  return (
    <View style={e.caixa}>
      <View style={e.circulo}><Ionicons name={icone} size={30} color={Cores.primaria} /></View>
      {titulo ? <Text style={e.titulo}>{titulo}</Text> : null}
      {mensagem ? <Text style={e.mensagem}>{mensagem}</Text> : null}
      {acao ? <Botao {...acao} variante="secundario" compacto style={{ marginTop: Espaco.md }} /> : null}
    </View>
  );
}

const e = StyleSheet.create({
  caixa: {
    alignItems: 'center', paddingVertical: Espaco.xxl, paddingHorizontal: Espaco.xl,
    backgroundColor: Cores.superficie, borderRadius: Raio.lg,
  },
  circulo: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: Cores.primariaSuave,
    alignItems: 'center', justifyContent: 'center', marginBottom: Espaco.md,
  },
  titulo: { fontSize: 16, fontWeight: '800', color: Cores.texto, textAlign: 'center' },
  mensagem: { fontSize: 14, color: Cores.textoClaro, textAlign: 'center', marginTop: 6, lineHeight: 20 },
});
