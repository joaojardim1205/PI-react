import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, Espaco, Raio } from '../estilos/tema';
import { useToast } from '../contextos/ContextoToast';
import { exportarTabelas, imprimirTabelas, FORMATOS } from '../util/exportar';
import ModalFormulario from './ModalFormulario';

/**
 * Folha "Exportar": escolhe o formato e abre o compartilhamento do sistema.
 * `gerarTabelas` é chamada só na hora de exportar (evita montar tabelas grandes à toa).
 */
export default function PainelExportar({
  visivel, aoFechar, titulo, subtitulo, gerarTabelas,
}) {
  const { mostrarToast } = useToast();
  const [ocupado, setOcupado] = useState(null);

  const executar = async (formato) => {
    setOcupado(formato);
    try {
      const tabelas = gerarTabelas();
      if (formato === 'imprimir') await imprimirTabelas(tabelas, { titulo, subtitulo });
      else await exportarTabelas(tabelas, { formato, titulo, subtitulo });
      aoFechar();
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível exportar.', 'erro');
    } finally {
      setOcupado(null);
    }
  };

  const opcoes = [
    ...FORMATOS,
    { valor: 'imprimir', rotulo: 'Imprimir', icone: 'print-outline', descricao: 'Impressora ou "Salvar como PDF"' },
  ];

  return (
    <ModalFormulario visivel={visivel} aoFechar={aoFechar} titulo={`Exportar ${titulo}`}>
      <Text style={e.dica}>
        Escolha o formato. Em seguida, envie por WhatsApp, e-mail, Google Drive ou salve no aparelho.
      </Text>
      {opcoes.map((opcao) => (
        <Pressable
          key={opcao.valor}
          disabled={Boolean(ocupado)}
          onPress={() => executar(opcao.valor)}
          style={({ pressed }) => [e.opcao, pressed && e.pressionado, ocupado && ocupado !== opcao.valor && e.apagado]}
          accessibilityRole="button"
        >
          <View style={e.icone}><Ionicons name={opcao.icone} size={22} color={Cores.primaria} /></View>
          <View style={{ flex: 1 }}>
            <Text style={e.rotulo}>{ocupado === opcao.valor ? 'Gerando…' : opcao.rotulo}</Text>
            <Text style={e.descricao}>{opcao.descricao}</Text>
          </View>
          <Ionicons name="share-outline" size={18} color={Cores.textoFraco} />
        </Pressable>
      ))}
    </ModalFormulario>
  );
}

const e = StyleSheet.create({
  dica: { fontSize: 14, color: Cores.textoClaro, marginBottom: Espaco.md, lineHeight: 20 },
  opcao: {
    flexDirection: 'row', alignItems: 'center', gap: Espaco.md,
    padding: Espaco.md, borderRadius: Raio.md, borderWidth: 1.5, borderColor: Cores.borda, marginBottom: Espaco.sm,
  },
  pressionado: { backgroundColor: Cores.fundo },
  apagado: { opacity: 0.4 },
  icone: {
    width: 42, height: 42, borderRadius: Raio.md, backgroundColor: Cores.primariaSuave, alignItems: 'center', justifyContent: 'center',
  },
  rotulo: { fontSize: 16, fontWeight: '700', color: Cores.texto },
  descricao: { fontSize: 13, color: Cores.textoClaro, marginTop: 2 },
});
