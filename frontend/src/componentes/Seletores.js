import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, PaletaPersonalizada } from '../estilos/tema';

/**
 * Conjunto de ícones disponíveis para personalizar tipos de avaliação.
 */
export const ICONES_DISPONIVEIS = [
  'document-text-outline', 'book-outline', 'create-outline', 'easel-outline',
  'flask-outline', 'mic-outline', 'people-outline', 'bulb-outline',
  'color-palette-outline', 'musical-notes-outline', 'football-outline', 'calculator-outline',
  'globe-outline', 'rocket-outline', 'ribbon-outline', 'clipboard-outline',
];

/**
 * SeletorIcone — grade de ícones selecionáveis.
 */
export function SeletorIcone({ rotulo = 'Ícone', valor, aoSelecionar, cor = Cores.primaria }) {
  return (
    <View style={e.bloco}>
      {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
      <View style={e.grade}>
        {ICONES_DISPONIVEIS.map((ic) => {
          const ativo = valor === ic;
          return (
            <TouchableOpacity
              key={ic}
              activeOpacity={0.7}
              onPress={() => aoSelecionar(ic)}
              style={[
                e.iconeCaixa,
                ativo && { backgroundColor: cor, borderColor: cor },
              ]}
            >
              <Ionicons name={ic} size={20} color={ativo ? Cores.branco : Cores.textoClaro} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

/**
 * SeletorCor — paleta de cores selecionáveis.
 */
export function SeletorCor({ rotulo = 'Cor', valor, aoSelecionar, paleta = PaletaPersonalizada }) {
  return (
    <View style={e.bloco}>
      {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
      <View style={e.gradeCores}>
        {paleta.map((c) => {
          const ativo = valor === c;
          return (
            <TouchableOpacity
              key={c}
              activeOpacity={0.8}
              onPress={() => aoSelecionar(c)}
              style={[e.corCaixa, { backgroundColor: c }, ativo && e.corAtiva]}
            >
              {ativo ? <Ionicons name="checkmark" size={16} color={Cores.branco} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

/**
 * SeletorOpcao — botões segmentados (chips) para escolher entre opções.
 */
export function SeletorOpcao({ rotulo, opcoes, valor, aoSelecionar, cor = Cores.primaria }) {
  return (
    <View style={e.bloco}>
      {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
      <View style={e.linhaOpcoes}>
        {opcoes.map((op) => {
          const ativo = valor === op.valor;
          return (
            <TouchableOpacity
              key={op.valor}
              activeOpacity={0.75}
              onPress={() => aoSelecionar(op.valor)}
              style={[e.chip, ativo && { backgroundColor: cor, borderColor: cor }]}
            >
              {op.icone ? (
                <Ionicons name={op.icone} size={15} color={ativo ? Cores.branco : Cores.primaria} />
              ) : null}
              <Text style={[e.chipTexto, ativo && { color: Cores.branco }]}>{op.rotulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  bloco: { marginBottom: 14 },
  rotulo: { fontSize: 12, fontWeight: '700', color: Cores.texto, marginBottom: 8 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconeCaixa: {
    width: 44, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: Cores.bordaSuave, backgroundColor: Cores.fundoCartao,
  },
  gradeCores: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  corCaixa: {
    width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  corAtiva: { borderColor: Cores.texto, transform: [{ scale: 1.1 }] },
  linhaOpcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 9, paddingHorizontal: 14, borderRadius: 999,
    borderWidth: 1.5, borderColor: Cores.bordaSuave, backgroundColor: Cores.fundo,
  },
  chipTexto: { fontSize: 13, fontWeight: '700', color: Cores.primaria },
});
