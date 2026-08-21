import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores, sombra } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { ResultadoAvaliacao } from '../../modelos/Avaliacao';
import LayoutApp from '../../componentes/LayoutApp';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import PressavelAnimado from '../../componentes/PressavelAnimado';
import MencaoBadge from '../../componentes/MencaoBadge';
import { iniciaisDe } from '../../componentes/Avatar';

/**
 * Tela de notas de uma avaliação (estilo tabela do protótipo).
 * Mostra nota (quantitativa) e/ou menção (qualitativa) conforme o modo.
 * Ao tocar, abre o resultado detalhado do aluno.
 */
export default function TelaNotasAvaliacao() {
  const router = useRouter();
  const { avaliacaoId } = useLocalSearchParams();
  const {
    buscarAvaliacaoPorId, buscarResultadosPorAvaliacao, buscarTurmaPorId,
    buscarAlunosPorTurma, buscarTipoPorId, buscarMencaoPorCodigo,
  } = useDados();

  const avaliacao = buscarAvaliacaoPorId(avaliacaoId);

  if (!avaliacao) {
    return (
      <LayoutApp titulo="Avaliação" podeVoltar>
        <View style={e.vazio}>
          <Ionicons name="alert-circle-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Avaliação não encontrada.</Text>
        </View>
      </LayoutApp>
    );
  }

  const tipo = buscarTipoPorId(avaliacao.tipo);
  const modo = avaliacao.modo || 'quantitativo';
  const mostrarNota = modo !== 'qualitativo';
  const mostrarMencao = modo !== 'quantitativo';

  const resultados = buscarResultadosPorAvaliacao(avaliacaoId);
  const turma = buscarTurmaPorId(avaliacao.turmaId);
  const alunosTurma = buscarAlunosPorTurma(avaliacao.turmaId);

  const linhas = alunosTurma.map((al) => {
    const bruto = resultados.find(r => r.alunoId === al.id);
    const resultado = bruto ? new ResultadoAvaliacao(bruto) : null;
    return { aluno: al, resultado };
  });

  return (
    <LayoutApp
      titulo={avaliacao.titulo}
      subtitulo={`${tipo?.nome || 'Avaliação'} · ${turma?.nome || ''} · ${avaliacao.data}`}
      podeVoltar
    >
      {/* Cabeçalho da tabela */}
      <View style={e.cabecalhoTabela}>
        <Text style={[e.colNome, e.thTexto]}>Aluno</Text>
        <Text style={[e.colFaltas, e.thTexto]}>Faltas</Text>
        {mostrarNota && <Text style={[e.colNota, e.thTexto]}>Nota</Text>}
        {mostrarMencao && <Text style={[e.colMencao, e.thTexto]}>Menção</Text>}
      </View>

      <View style={{ gap: 8 }}>
        {linhas.map(({ aluno, resultado }, i) => {
          const temResultado = !!resultado;
          const nota = temResultado ? resultado.obterNota10() : null;
          const faltas = temResultado ? resultado.faltas : 0;
          const codMencao = temResultado ? resultado.obterMencao() : null;
          const def = codMencao ? buscarMencaoPorCodigo(codMencao) : null;
          const corNota = nota == null ? Cores.textoClaro : nota >= 6 ? Cores.verde : Cores.coral;

          return (
            <EntradaAnimada key={aluno.id} indice={i}>
              <PressavelAnimado
                style={e.linha}
                escala={0.98}
                onPress={() => router.navigate(`/professor/resultado-aluno/${avaliacaoId}/${aluno.id}`)}
              >
                <View style={e.avatar}>
                  <Text style={e.avatarTexto}>{iniciaisDe(aluno.nome)}</Text>
                </View>
                <View style={e.colNome}>
                  <Text style={e.nomeTexto} numberOfLines={1}>{aluno.nome}</Text>
                  <Text style={e.matriculaTexto}>Mat. {aluno.matricula}</Text>
                </View>
                <Text style={[e.colFaltas, e.faltasTexto, faltas > 0 && { color: Cores.coral }]}>{faltas}</Text>
                {mostrarNota && (
                  <View style={e.colNota}>
                    <Text style={[e.notaTexto, { color: corNota }]}>{nota == null ? '—' : nota.toFixed(1)}</Text>
                  </View>
                )}
                {mostrarMencao && (
                  <View style={e.colMencao}>
                    {codMencao ? (
                      <MencaoBadge codigo={codMencao} cor={def?.cor || Cores.roxo} tamanho="pequeno" />
                    ) : (
                      <Text style={e.matriculaTexto}>—</Text>
                    )}
                  </View>
                )}
                <Ionicons name="chevron-forward" size={18} color={Cores.textoClaro} style={{ marginLeft: 4 }} />
              </PressavelAnimado>
            </EntradaAnimada>
          );
        })}
      </View>

      <View style={e.dica}>
        <Ionicons name="hand-left-outline" size={16} color={Cores.primaria} />
        <Text style={e.dicaTexto}>Toque em um aluno para ver e moldar a nota, a menção e a observação.</Text>
      </View>
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  cabecalhoTabela: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 8 },
  thTexto: { fontSize: 11, fontWeight: '800', color: Cores.textoClaro, textTransform: 'uppercase' },
  colNome: { flex: 1, marginLeft: 12 },
  colFaltas: { width: 50, textAlign: 'center' },
  colNota: { width: 46, alignItems: 'center', textAlign: 'center' },
  colMencao: { width: 56, alignItems: 'center' },
  linha: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Cores.fundo, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(2),
  },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Cores.primaria, justifyContent: 'center', alignItems: 'center' },
  avatarTexto: { color: Cores.branco, fontWeight: '800', fontSize: 13 },
  nomeTexto: { fontSize: 14, fontWeight: '700', color: Cores.texto },
  matriculaTexto: { fontSize: 11, color: Cores.textoClaro, marginTop: 1 },
  faltasTexto: { fontSize: 15, fontWeight: '700', color: Cores.texto },
  notaTexto: { fontSize: 16, fontWeight: '800' },
  dica: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18,
    backgroundColor: Cores.fundoCartao, borderRadius: 12, padding: 14,
  },
  dicaTexto: { flex: 1, fontSize: 12, color: Cores.textoClaro },
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14, textAlign: 'center' },
});
