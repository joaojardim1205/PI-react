import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, Espaco, Raio } from '../estilos/tema';

/**
 * Campo de texto com rótulo, mensagem de erro e alternância de senha.
 * Demais props (autoCapitalize, autoComplete, returnKeyType...) vão direto ao TextInput.
 */
export default function Campo({
  rotulo,
  valor,
  aoMudar,
  segura = false,
  placeholder,
  tipoTeclado = 'default',
  erro,
  ajuda,
  multiline = false,
  icone,
  style,
  ...resto
}) {
  const [focado, setFocado] = useState(false);
  const [visivel, setVisivel] = useState(false);

  return (
    <View style={[e.bloco, style]}>
      {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
      <View style={[e.campo, focado && e.focado, erro && e.comErro, multiline && e.multilinha]}>
        {icone ? <Ionicons name={icone} size={19} color={Cores.textoFraco} style={e.icone} /> : null}
        <TextInput
          value={valor === null || valor === undefined ? '' : String(valor)}
          onChangeText={aoMudar}
          secureTextEntry={segura && !visivel}
          placeholder={placeholder}
          placeholderTextColor={Cores.textoFraco}
          keyboardType={tipoTeclado}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={() => setFocado(true)}
          onBlur={() => setFocado(false)}
          style={[e.input, multiline && e.inputMultilinha]}
          accessibilityLabel={rotulo || placeholder}
          {...resto}
        />
        {segura ? (
          <Pressable onPress={() => setVisivel((v) => !v)} hitSlop={10} accessibilityLabel={visivel ? 'Ocultar senha' : 'Mostrar senha'}>
            <Ionicons name={visivel ? 'eye-off-outline' : 'eye-outline'} size={20} color={Cores.textoClaro} />
          </Pressable>
        ) : null}
        {!segura && !multiline && valor && focado ? (
          <Pressable onPress={() => aoMudar('')} hitSlop={10} accessibilityLabel="Limpar">
            <Ionicons name="close-circle" size={18} color={Cores.textoFraco} />
          </Pressable>
        ) : null}
      </View>
      {erro ? <Text style={e.erro}>{erro}</Text> : ajuda ? <Text style={e.ajuda}>{ajuda}</Text> : null}
    </View>
  );
}

export function Busca({ valor, aoMudar, placeholder = 'Buscar' }) {
  return (
    <Campo
      valor={valor}
      aoMudar={aoMudar}
      placeholder={placeholder}
      icone="search"
      autoCorrect={false}
      autoCapitalize="none"
      returnKeyType="search"
      style={{ marginBottom: 0 }}
    />
  );
}

const e = StyleSheet.create({
  bloco: { marginBottom: Espaco.md },
  rotulo: { fontSize: 13, fontWeight: '700', color: Cores.textoClaro, marginBottom: 6 },
  campo: {
    flexDirection: 'row', alignItems: 'center', gap: Espaco.sm,
    minHeight: 50, paddingHorizontal: Espaco.md,
    backgroundColor: Cores.superficie, borderRadius: Raio.md,
    borderWidth: 1.5, borderColor: Cores.borda,
  },
  multilinha: { alignItems: 'flex-start', paddingVertical: Espaco.sm },
  focado: { borderColor: Cores.primaria },
  comErro: { borderColor: Cores.perigo },
  icone: { marginRight: -2 },
  input: { flex: 1, fontSize: 16, color: Cores.texto, paddingVertical: Espaco.sm },
  inputMultilinha: { minHeight: 96 },
  erro: { color: Cores.perigo, fontSize: 13, fontWeight: '600', marginTop: 4 },
  ajuda: { color: Cores.textoFraco, fontSize: 12, marginTop: 4 },
});
