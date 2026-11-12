import React from 'react';
import {
  Modal, View, Text, StyleSheet, Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Cores, Espaco, Raio, comAlfa,
} from '../estilos/tema';
import Botao from './Botao';

// Diálogo de confirmação. `perigo` deixa o botão de confirmar vermelho (ações destrutivas).
export default function PopupConfirmacao({
  visivel,
  titulo = 'Tem certeza?',
  mensagem,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  perigo = false,
  aoConfirmar,
  aoCancelar,
}) {
  const cor = perigo ? Cores.perigo : Cores.primaria;
  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoCancelar} statusBarTranslucent>
      <Pressable style={e.fundo} onPress={aoCancelar}>
        <Pressable style={e.caixa} onPress={() => {}}>
          <View style={[e.icone, { backgroundColor: comAlfa(cor, 0.12) }]}>
            <Ionicons name={perigo ? 'trash-outline' : 'help-circle-outline'} size={28} color={cor} />
          </View>
          <Text style={e.titulo}>{titulo}</Text>
          {mensagem ? <Text style={e.mensagem}>{mensagem}</Text> : null}
          <View style={e.botoes}>
            <Botao titulo={textoCancelar} variante="secundario" cor={Cores.textoClaro} aoPressionar={aoCancelar} style={e.botao} />
            <Botao titulo={textoConfirmar} variante={perigo ? 'perigo' : 'primario'} aoPressionar={aoConfirmar} style={e.botao} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const e = StyleSheet.create({
  fundo: {
    flex: 1, backgroundColor: Cores.sobreposicao, justifyContent: 'center', alignItems: 'center', padding: Espaco.xl,
  },
  caixa: {
    width: '100%', maxWidth: 380, backgroundColor: Cores.superficie,
    borderRadius: Raio.xl, padding: Espaco.xl, alignItems: 'center',
  },
  icone: {
    width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: Espaco.md,
  },
  titulo: { fontSize: 18, fontWeight: '800', color: Cores.texto, textAlign: 'center' },
  mensagem: { fontSize: 15, color: Cores.textoClaro, textAlign: 'center', marginTop: Espaco.sm, lineHeight: 21 },
  botoes: { flexDirection: 'row', gap: Espaco.md, marginTop: Espaco.xl, alignSelf: 'stretch' },
  botao: { flex: 1, paddingHorizontal: Espaco.sm },
});
