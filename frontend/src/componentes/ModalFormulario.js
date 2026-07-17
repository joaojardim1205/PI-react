import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, sombra } from '../estilos/tema';

/**
 * Modal genérico para formulários.
 * Fecha ao tocar no fundo ou no botão de fechar.
 */
export default function ModalFormulario({ visivel, aoFechar, titulo, children }) {
  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoFechar}>
      <TouchableOpacity style={e.fundo} activeOpacity={1} onPress={aoFechar}>
        <TouchableOpacity activeOpacity={1} style={e.conteudo} onPress={() => {}}>
          <View style={e.cabecalho}>
            <Text style={e.titulo}>{titulo}</Text>
            <TouchableOpacity onPress={aoFechar} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={24} color={Cores.textoClaro} />
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const e = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  conteudo: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
    backgroundColor: Cores.fundo,
    borderRadius: 16,
    padding: 22,
    ...sombra(8),
  },
  cabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  titulo: { fontSize: 18, fontWeight: '800', color: Cores.primaria },
});
