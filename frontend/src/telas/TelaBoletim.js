import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { Cores, Espaco, Raio, comAlfa } from '../estilos/tema';
import { useDados } from '../contextos/ContextoDados';
import {
  calcularBoletim, corDaNota, formatarNota, MEDIA_APROVACAO, FREQUENCIA_MINIMA, TRIMESTRES,
} from '../util/desempenho';
import { formatarDataCurta } from '../util/datas';
import { montarTabelas } from '../util/tabelasExportacao';
import Tela from '../componentes/Tela';
import Cartao from '../componentes/Cartao';
import Avatar from '../componentes/Avatar';
import EstadoVazio from '../componentes/EstadoVazio';
import Estatistica, { GradeEstatisticas } from '../componentes/Estatistica';
import { SeletorOpcao } from '../componentes/Seletores';
import PainelExportar from '../componentes/PainelExportar';

const ORDENACOES = [
  { valor: 'nome', rotulo: 'A–Z' },
  { valor: 'media', rotulo: 'Menor média' },
  { valor: 'frequencia', rotulo: 'Menor frequência' },
];

/**
 * Boletim da turma: média ponderada por trimestre (ou do ano), notas lançadas
 * e frequência da chamada. Toque num aluno para ver as notas de cada avaliação.
 */
export default function TelaBoletim() {
  const { turmaId } = useLocalSearchParams();
  const dados = useDados();
  const {
    buscarTurmaPorId, buscarAlunosPorTurma, buscarAvaliacoesPorTurma, buscarFrequenciasPorTurma, resultados,
  } = dados;
  const [trimestre, setTrimestre] = useState('ano');
  const [ordem, setOrdem] = useState('nome');
  const [aberto, setAberto] = useState(null);
  const [exportando, setExportando] = useState(false);

  const turma = buscarTurmaPorId(turmaId);
  const alunos = buscarAlunosPorTurma(turmaId);
  const avaliacoes = buscarAvaliacoesPorTurma(turmaId);
  const frequencias = buscarFrequenciasPorTurma(turmaId);

  const linhas = useMemo(() => {
    const lista = calcularBoletim({
      alunos, avaliacoes, resultados, frequencias, trimestre: trimestre === 'ano' ? null : trimestre,
    });
    const valor = (n) => (n === null ? Infinity : n);
    return lista.sort((a, b) => {
      if (ordem === 'media') return valor(a.media) - valor(b.media);
      if (ordem === 'frequencia') return valor(a.percentual) - valor(b.percentual);
      return a.aluno.nome.localeCompare(b.aluno.nome);
    });
  }, [alunos, avaliacoes, resultados, frequencias, trimestre, ordem]);

  if (!turma) {
    return <Tela titulo="Boletim" podeVoltar><EstadoVazio icone="alert-circle-outline" titulo="Turma não encontrada" /></Tela>;
  }

  const comMedia = linhas.filter((l) => l.media !== null);
  const abaixo = comMedia.filter((l) => l.media < MEDIA_APROVACAO).length;
  const freqBaixa = linhas.filter((l) => l.percentual !== null && l.percentual < FREQUENCIA_MINIMA).length;
  const mediaGeral = comMedia.length ? comMedia.reduce((s, l) => s + l.media, 0) / comMedia.length : null;

  return (
    <Tela
      titulo="Boletim"
      subtitulo={turma.nome}
      podeVoltar
      acoes={[{ icone: 'share-outline', rotulo: 'Exportar boletim', aoPressionar: () => setExportando(true) }]}
    >
      <SeletorOpcao
        opcoes={[{ valor: 'ano', rotulo: 'Ano todo' }, ...TRIMESTRES.map((t) => ({ valor: t, rotulo: `${t}º trimestre` }))]}
        valor={trimestre}
        aoSelecionar={setTrimestre}
        rolavel
      />

      <GradeEstatisticas>
        <Estatistica icone="stats-chart-outline" valor={formatarNota(mediaGeral === null ? null : Number(mediaGeral.toFixed(1)))} rotulo="Média da turma" cor={corDaNota(mediaGeral, Cores)} />
        <Estatistica icone="trending-down-outline" valor={abaixo} rotulo={`Abaixo de ${MEDIA_APROVACAO}`} cor={abaixo ? Cores.perigo : Cores.sucesso} />
        <Estatistica icone="alert-circle-outline" valor={freqBaixa} rotulo={`Freq. < ${FREQUENCIA_MINIMA}%`} cor={freqBaixa ? Cores.alerta : Cores.sucesso} />
      </GradeEstatisticas>

      <SeletorOpcao rotulo="Ordenar por" opcoes={ORDENACOES} valor={ordem} aoSelecionar={setOrdem} rolavel />

      {linhas.length === 0 ? (
        <EstadoVazio icone="people-outline" titulo="Turma sem alunos" />
      ) : linhas.map((linha) => {
        const expandido = aberto === linha.aluno.id;
        const corMedia = corDaNota(linha.media, Cores);
        return (
          <Cartao key={linha.aluno.id} aoPressionar={() => setAberto(expandido ? null : linha.aluno.id)} acessivel={`${linha.aluno.nome}, média ${formatarNota(linha.media)}`}>
            <View style={e.linha}>
              <Avatar nome={linha.aluno.nome} tamanho={40} cor={corMedia} />
              <View style={{ flex: 1 }}>
                <Text style={e.nome} numberOfLines={1}>{linha.aluno.nome}</Text>
                <Text style={e.info}>
                  {linha.lancadas}/{linha.totalAvaliacoes} notas · {linha.percentual === null ? 'sem chamada' : `${linha.percentual}% presença (${linha.faltas} falta${linha.faltas === 1 ? '' : 's'})`}
                </Text>
                <Text style={[e.situacao, { color: linha.situacao === 'Acima da média' ? Cores.sucesso : linha.situacao === 'Sem notas' ? Cores.textoFraco : Cores.perigo }]}>
                  {linha.situacao}
                </Text>
              </View>
              <View style={[e.media, { backgroundColor: comAlfa(corMedia, 0.12) }]}>
                <Text style={[e.mediaValor, { color: corMedia }]}>{formatarNota(linha.media)}</Text>
              </View>
            </View>
            {expandido ? (
              <View style={e.detalhes}>
                {linha.notas.length === 0 ? <Text style={e.info}>Nenhuma avaliação neste período.</Text> : linha.notas.map(({ avaliacao, nota, peso }) => (
                  <View key={avaliacao.id} style={e.nota}>
                    <Ionicons name={nota === null ? 'ellipse-outline' : 'checkmark-circle'} size={16} color={nota === null ? Cores.textoFraco : corDaNota(nota, Cores)} />
                    <Text style={e.notaTitulo} numberOfLines={1}>{avaliacao.titulo}</Text>
                    <Text style={e.notaData}>{formatarDataCurta(avaliacao.data)}{Number(peso) !== 1 ? ` · p${String(peso).replace('.', ',')}` : ''}</Text>
                    <Text style={[e.notaValor, { color: corDaNota(nota, Cores) }]}>{formatarNota(nota)}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </Cartao>
        );
      })}
      <Text style={e.legenda}>
        Média ponderada pelo peso de cada avaliação. Avaliações sem nota não entram na média.
      </Text>

      <PainelExportar
        visivel={exportando}
        aoFechar={() => setExportando(false)}
        titulo={`Boletim ${turma.nome}`}
        gerarTabelas={() => montarTabelas(['boletim'], dados, { turmaIds: [turma.id] })}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  nome: { fontSize: 16, fontWeight: '700', color: Cores.texto },
  info: { fontSize: 12, color: Cores.textoClaro, marginTop: 2 },
  situacao: { fontSize: 12, fontWeight: '800', marginTop: 2 },
  media: { minWidth: 56, height: 48, borderRadius: Raio.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  mediaValor: { fontSize: 20, fontWeight: '900' },
  detalhes: { marginTop: Espaco.md, paddingTop: Espaco.md, borderTopWidth: 1, borderTopColor: Cores.bordaSuave, gap: Espaco.sm },
  nota: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  notaTitulo: { flex: 1, fontSize: 14, color: Cores.texto },
  notaData: { fontSize: 12, color: Cores.textoFraco },
  notaValor: { width: 36, textAlign: 'right', fontSize: 15, fontWeight: '800' },
  legenda: { fontSize: 12, color: Cores.textoFraco, textAlign: 'center', lineHeight: 17 },
});
