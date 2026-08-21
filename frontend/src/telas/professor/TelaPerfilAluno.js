import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores, sombra } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { ResultadoAvaliacao } from '../../modelos/Avaliacao';
import LayoutApp from '../../componentes/LayoutApp';
import Avatar, { iniciaisDe } from '../../componentes/Avatar';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import MencaoBadge from '../../componentes/MencaoBadge';

/**
 * Perfil detalhado do aluno: dados + todas as avaliações e menções.
 */
export default function TelaPerfilAluno() {
  const router = useRouter();
  const { alunoId } = useLocalSearchParams();
  const {
    buscarAlunoPorId, buscarTurmaPorId, buscarInstituicaoPorId,
    resultados, buscarAvaliacaoPorId, buscarTipoPorId, buscarMencaoPorCodigo,
  } = useDados();

  const aluno = buscarAlunoPorId(alunoId);

  if (!aluno) {
    return (
      <LayoutApp titulo="Aluno" podeVoltar>
        <View style={e.vazio}>
          <Ionicons name="alert-circle-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Aluno não encontrado.</Text>
        </View>
      </LayoutApp>
    );
  }

  const turma = buscarTurmaPorId(aluno.turmaId);
  const inst = turma && buscarInstituicaoPorId(turma.instituicaoId);
  const meus = resultados.filter(r => r.alunoId === alunoId);

  const notas = meus.map(r => new ResultadoAvaliacao(r).obterNota10());
  const media = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length) : null;

  return (
    <LayoutApp titulo={aluno.nome} subtitulo={`${turma?.nome || ''} · ${inst?.nome || ''}`} podeVoltar>
      {/* Cartão de perfil */}
      <View style={e.cabecalho}>
        <Avatar iniciais={iniciaisDe(aluno.nome)} tamanho={72} cor={Cores.verde} />
        <Text style={e.nome}>{aluno.nome}</Text>
        <View style={e.linhaInfo}>
          <View style={e.infoBloco}>
            <Text style={e.infoRotulo}>Matrícula</Text>
            <Text style={e.infoValor}>{aluno.matricula}</Text>
          </View>
          <View style={e.divisor} />
          <View style={e.infoBloco}>
            <Text style={e.infoRotulo}>Avaliações</Text>
            <Text style={e.infoValor}>{meus.length}</Text>
          </View>
          <View style={e.divisor} />
          <View style={e.infoBloco}>
            <Text style={e.infoRotulo}>Média</Text>
            <Text style={[e.infoValor, { color: media == null ? Cores.textoClaro : media >= 6 ? Cores.verde : Cores.coral }]}>
              {media == null ? '—' : media.toFixed(1)}
            </Text>
          </View>
        </View>
      </View>

      <Text style={e.secao}>Desempenho nas avaliações</Text>
      {meus.length === 0 ? (
        <View style={e.cartaoVazio}>
          <Text style={e.vazioTexto}>Este aluno ainda não possui resultados registrados.</Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {meus.map((r, i) => {
            const aval = buscarAvaliacaoPorId(r.avaliacaoId);
            const tipo = aval && buscarTipoPorId(aval.tipo);
            const res = new ResultadoAvaliacao(r);
            const nota = res.obterNota10();
            const cod = res.obterMencao();
            const def = buscarMencaoPorCodigo(cod);
            return (
              <EntradaAnimada key={r.id} indice={i}>
                <LinhaLista
                  iconeAvatar={tipo?.icone || 'document-text-outline'}
                  corAvatar={tipo?.cor || Cores.azul}
                  titulo={aval?.titulo || 'Avaliação'}
                  subtitulo={`${tipo?.nome || ''} · ${aval?.data || ''}`}
                  aoPressionar={() => router.navigate(`/professor/resultado-aluno/${r.avaliacaoId}/${alunoId}`)}
                  direita={
                    <View style={e.direita}>
                      <MencaoBadge codigo={cod} cor={def?.cor || Cores.roxo} tamanho="pequeno" />
                      <View style={[e.pilula, { backgroundColor: nota >= 6 ? Cores.verde : Cores.coral }]}>
                        <Text style={e.pilulaTexto}>{nota.toFixed(1)}</Text>
                      </View>
                    </View>
                  }
                />
              </EntradaAnimada>
            );
          })}
        </View>
      )}
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  cabecalho: {
    backgroundColor: Cores.fundo, borderRadius: 18, padding: 22, alignItems: 'center',
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(3), marginBottom: 20,
  },
  nome: { fontSize: 20, fontWeight: '900', color: Cores.texto, marginTop: 12 },
  linhaInfo: { flexDirection: 'row', alignItems: 'center', marginTop: 16, alignSelf: 'stretch', justifyContent: 'space-around' },
  infoBloco: { alignItems: 'center', flex: 1 },
  divisor: { width: 1, height: 32, backgroundColor: Cores.bordaSuave },
  infoRotulo: { fontSize: 11, color: Cores.textoClaro, fontWeight: '700', textTransform: 'uppercase' },
  infoValor: { fontSize: 18, fontWeight: '900', color: Cores.texto, marginTop: 2 },
  secao: { fontSize: 15, fontWeight: '800', color: Cores.primaria, marginBottom: 12 },
  cartaoVazio: {
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 22, alignItems: 'center',
    borderWidth: 1, borderColor: Cores.bordaSuave,
  },
  direita: { flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 4 },
  pilula: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pilulaTexto: { color: Cores.branco, fontWeight: '800', fontSize: 13 },
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14, textAlign: 'center' },
});
