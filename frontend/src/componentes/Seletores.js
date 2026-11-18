import React, { useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, ScrollView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  Cores, Espaco, Raio, PaletaPersonalizada, comAlfa,
} from '../estilos/tema';
import { deISO, paraISO, formatarData, formatarDataCurta } from '../util/datas';

const ICONES_DISPONIVEIS = [
  'document-text-outline', 'book-outline', 'create-outline', 'easel-outline',
  'flask-outline', 'mic-outline', 'people-outline', 'bulb-outline',
  'color-palette-outline', 'musical-notes-outline', 'football-outline', 'calculator-outline',
  'globe-outline', 'rocket-outline', 'ribbon-outline', 'clipboard-outline',
];

function Rotulo({ texto }) {
  return texto ? <Text style={e.rotulo}>{texto}</Text> : null;
}

/**
 * Chips de escolha única. opcoes: [{ valor, rotulo, cor?, icone? }].
 * `rolavel` põe os chips numa linha horizontal (bom para muitas opções curtas).
 */
export function SeletorOpcao({
  rotulo, opcoes, valor, aoSelecionar, cor = Cores.primaria, rolavel = false,
}) {
  const chips = opcoes.map((opcao) => {
    const ativo = String(opcao.valor) === String(valor);
    const corChip = opcao.cor || cor;
    return (
      <Pressable
        key={String(opcao.valor)}
        onPress={() => aoSelecionar(opcao.valor)}
        style={[e.chip, ativo && { backgroundColor: corChip, borderColor: corChip }]}
        accessibilityRole="radio"
        accessibilityState={{ selected: ativo }}
      >
        {opcao.icone ? <Ionicons name={opcao.icone} size={16} color={ativo ? Cores.branco : corChip} /> : null}
        <Text style={[e.chipTexto, ativo && { color: Cores.branco }]}>{opcao.rotulo}</Text>
      </Pressable>
    );
  });
  return (
    <View style={e.bloco}>
      <Rotulo texto={rotulo} />
      {rolavel ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={e.linha}>{chips}</ScrollView>
      ) : (
        <View style={[e.linha, e.quebra]}>{chips}</View>
      )}
    </View>
  );
}

export function SeletorCor({ rotulo = 'Cor', valor, aoSelecionar, paleta = PaletaPersonalizada }) {
  return (
    <View style={e.bloco}>
      <Rotulo texto={rotulo} />
      <View style={[e.linha, e.quebra]}>
        {paleta.map((cor) => (
          <Pressable
            key={cor}
            onPress={() => aoSelecionar(cor)}
            style={[e.cor, { backgroundColor: cor }, valor === cor && e.corAtiva]}
            accessibilityRole="radio"
            accessibilityState={{ selected: valor === cor }}
            accessibilityLabel={`Cor ${cor}`}
          >
            {valor === cor ? <Ionicons name="checkmark" size={18} color={Cores.branco} /> : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function SeletorIcone({ rotulo = 'Ícone', valor, aoSelecionar, cor = Cores.primaria }) {
  return (
    <View style={e.bloco}>
      <Rotulo texto={rotulo} />
      <View style={[e.linha, e.quebra]}>
        {ICONES_DISPONIVEIS.map((icone) => {
          const ativo = valor === icone;
          return (
            <Pressable
              key={icone}
              onPress={() => aoSelecionar(icone)}
              style={[e.icone, ativo && { backgroundColor: cor, borderColor: cor }]}
              accessibilityRole="radio"
              accessibilityState={{ selected: ativo }}
            >
              <Ionicons name={icone} size={20} color={ativo ? Cores.branco : cor} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Data no formato 'AAAA-MM-DD' com o calendário nativo do sistema.
 * `navegacao` mostra setas para ir ao dia anterior/seguinte (útil na chamada).
 */
export function SeletorData({ rotulo, valor, aoMudar, navegacao = false }) {
  const [aberto, setAberto] = useState(false);
  const data = deISO(valor) || new Date();

  const mover = (dias) => {
    const nova = new Date(data);
    nova.setDate(nova.getDate() + dias);
    aoMudar(paraISO(nova));
  };

  return (
    <View style={e.bloco}>
      <Rotulo texto={rotulo} />
      <View style={e.dataLinha}>
        {navegacao ? (
          <Pressable onPress={() => mover(-1)} style={e.seta} hitSlop={6} accessibilityLabel="Dia anterior">
            <Ionicons name="chevron-back" size={20} color={Cores.primaria} />
          </Pressable>
        ) : null}
        <Pressable onPress={() => setAberto(true)} style={e.data} accessibilityRole="button" accessibilityLabel={`Data: ${formatarData(valor)}`}>
          <Ionicons name="calendar-outline" size={19} color={Cores.primaria} />
          <Text style={e.dataTexto}>{formatarDataCurta(valor)}</Text>
          <Text style={e.dataAno}>{formatarData(valor)}</Text>
          {Platform.OS === 'web' ? (
            // Sem calendário nativo no navegador: um <input type="date"> invisível sobre o botão
            // abre o calendário do próprio navegador.
            <input
              type="date"
              value={valor || ''}
              aria-label={rotulo || 'Data'}
              onChange={(evento) => evento.target.value && aoMudar(evento.target.value)}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
            />
          ) : null}
        </Pressable>
        {navegacao ? (
          <Pressable onPress={() => mover(1)} style={e.seta} hitSlop={6} accessibilityLabel="Próximo dia">
            <Ionicons name="chevron-forward" size={20} color={Cores.primaria} />
          </Pressable>
        ) : null}
      </View>
      {aberto && Platform.OS !== 'web' ? (
        <DateTimePicker
          value={data}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={(evento, escolhida) => {
            setAberto(false);
            if (evento.type === 'set' && escolhida) aoMudar(paraISO(escolhida));
          }}
        />
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  bloco: { marginBottom: Espaco.md },
  rotulo: { fontSize: 13, fontWeight: '700', color: Cores.textoClaro, marginBottom: 6 },
  linha: { flexDirection: 'row', gap: Espaco.sm },
  quebra: { flexWrap: 'wrap' },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, minHeight: 40, borderRadius: Raio.total,
    borderWidth: 1.5, borderColor: Cores.borda, backgroundColor: Cores.superficie,
  },
  chipTexto: { fontSize: 14, fontWeight: '700', color: Cores.texto },
  cor: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
  },
  corAtiva: { borderWidth: 3, borderColor: comAlfa('#000000', 0.25) },
  icone: {
    width: 44, height: 44, borderRadius: Raio.md, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Cores.borda, backgroundColor: Cores.superficie,
  },
  dataLinha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  data: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: Espaco.sm,
    minHeight: 50, paddingHorizontal: Espaco.md, borderRadius: Raio.md,
    borderWidth: 1.5, borderColor: Cores.borda, backgroundColor: Cores.superficie,
  },
  dataTexto: { flex: 1, fontSize: 16, fontWeight: '700', color: Cores.texto },
  dataAno: { fontSize: 13, color: Cores.textoClaro },
  seta: {
    width: 44, height: 50, borderRadius: Raio.md, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Cores.primariaSuave,
  },
});
