import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../estilos/tema';

/**
 * Campo de entrada estilizado.
 * Suporta texto, senha (com alternância de visibilidade) e botão de limpar.
 */
export default function Campo({
  rotulo,
  valor,
  aoMudar,
  segura = false,
  placeholder = 'Digite aqui',
  tipoTeclado = 'default',
  erro,
  multiline = false,
}) {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [focado, setFocado] = useState(false);

  return (
    <View style={e.bloco}>
      <View style={[e.campo, focado && e.campoFocado, erro && e.campoErro]}>
        <View style={e.linha}>
          <View style={{ flex: 1 }}>
            {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
            <TextInput
              value={valor}
              onChangeText={aoMudar}
              secureTextEntry={segura && !mostrarSenha}
              placeholder={placeholder}
              placeholderTextColor={Cores.textoClaro}
              keyboardType={tipoTeclado}
              autoCapitalize="none"
              autoCorrect={false}
              onFocus={() => setFocado(true)}
              onBlur={() => setFocado(false)}
              multiline={multiline}
              numberOfLines={multiline ? 4 : 1}
              textAlignVertical={multiline ? 'top' : 'center'}
              style={[
                e.input,
                multiline && e.inputMultilinha,
                Platform.OS === 'web' && { outlineStyle: 'none' },
              ]}
            />
          </View>

          {segura ? (
            <TouchableOpacity
              onPress={() => setMostrarSenha(v => !v)}
              style={e.botaoIcone}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'} size={18} color={Cores.textoClaro} />
            </TouchableOpacity>
          ) : !multiline && valor && valor.length > 0 ? (
            <TouchableOpacity
              onPress={() => aoMudar('')}
              style={e.botaoIcone}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle-outline" size={18} color={Cores.textoClaro} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
      {erro ? <Text style={e.erro}>{erro}</Text> : null}
    </View>
  );
}

const e = StyleSheet.create({
  bloco: { marginBottom: 10 },
  campo: {
    backgroundColor: Cores.fundoInput,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  campoFocado: { borderColor: Cores.primaria },
  campoErro: { borderColor: Cores.coral },
  linha: { flexDirection: 'row', alignItems: 'center' },
  rotulo: { fontSize: 11, fontWeight: '700', color: Cores.texto, letterSpacing: 0.3, marginBottom: 2 },
  input: { fontSize: 14, color: Cores.texto, paddingVertical: 2 },
  inputMultilinha: { minHeight: 80, paddingTop: 4 },
  botaoIcone: { paddingLeft: 10, alignSelf: 'center' },
  erro: { color: Cores.coral, fontSize: 11, fontWeight: '600', marginTop: 4, marginLeft: 2 },
});
