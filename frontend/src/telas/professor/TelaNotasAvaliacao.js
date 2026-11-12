import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores, Espaco, Raio, comAlfa } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { formatarData } from '../../util/datas';
import {
  notaDoResultado, mencaoDoResultado, corDaNota, formatarNota, mediaPonderada,
} from '../../util/desempenho';
import { montarTabelas } from '../../util/tabelasExportacao';
import Tela from '../../componentes/Tela';
import Cartao from '../../componentes/Cartao';
import LinhaLista from '../../componentes/LinhaLista';
import Botao from '../../componentes/Botao';
import EstadoVazio from '../../componentes/EstadoVazio';
import MencaoBadge from '../../componentes/MencaoBadge';
import Abas from '../../componentes/Abas';
import Estatistica, { GradeEstatisticas } from '../../componentes/Estatistica';
import FormularioAvaliacao from '../../componentes/FormularioAvaliacao';
import PainelExportar from '../../componentes/PainelExportar';
import { idsIguais } from '../../util/ids';

const MODOS = { quantitativo: 'Nota', qualitativo: 'Menção', misto: 'Nota e menção' };

export default function TelaNotasAvaliacao() {
  const router = useRouter();
  const { avaliacaoId } = useLocalSearchParams();
  const dados = useDados();
  const {
    buscarAvaliacaoPorId, buscarAlunosPorTurma, buscarResultadosPorAvaliacao, buscarTurmaPorId,
    buscarTipoPorId, mencoes,
  } = dados;
  const [filtro, setFiltro] = useState('todos');
  const [editando, setEditando] = useState(false);
  const [exportando, setExportando] = useState(false);

  const avaliacao = buscarAvaliacaoPorId(avaliacaoId);
  const resultados = buscarResultadosPorAvaliacao(avaliacaoId);
  const alunosTurma = useMemo(
    () => (avaliacao ? buscarAlunosPorTurma(avaliacao.turmaId) : []),
    [avaliacao, buscarAlunosPorTurma]
  );

  const linhas = useMemo(() => [...alunosTurma]
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .map((aluno) => {
      const resultado = resultados.find((r) => idsIguais(r.alunoId, aluno.id));
      return { aluno, resultado, nota: notaDoResultado(resultado), mencao: mencaoDoResultado(resultado, mencoes) };
    }), [alunosTurma, resultados, mencoes]);

  if (!avaliacao) {
    return <Tela titulo="Avaliação" podeVoltar><EstadoVazio icone="alert-circle-outline" titulo="Avaliação não encontrada" /></Tela>;
  }

  const turma = buscarTurmaPorId(avaliacao.turmaId);
  const tipo = buscarTipoPorId(avaliacao.tipo);
  const lancadas = linhas.filter((l) => l.resultado);
  const pendentes = linhas.filter((l) => !l.resultado);
  const notas = lancadas.map((l) => l.nota).filter((n) => n !== null);
  const media = mediaPonderada(notas.map((nota) => ({ nota, peso: 1 })));
  const visiveis = filtro === 'pendentes' ? pendentes : filtro === 'lancadas' ? lancadas : linhas;
  const abrirAluno = (alunoId) => router.navigate(`/professor/resultado-aluno/${avaliacao.id}/${alunoId}`);

  return (
    <Tela
      titulo={avaliacao.titulo}
      subtitulo={[turma?.nome, tipo?.nome, formatarData(avaliacao.data)].filter(Boolean).join(' · ')}
      podeVoltar
      acoes={[
        { icone: 'share-outline', rotulo: 'Exportar notas', aoPressionar: () => setExportando(true) },
        { icone: 'create-outline', rotulo: 'Editar avaliação', aoPressionar: () => setEditando(true) },
      ]}
      rodape={pendentes.length ? (
        <Botao titulo={`Corrigir próximo pendente (${pendentes.length})`} icone="flash-outline" aoPressionar={() => abrirAluno(pendentes[0].aluno.id)} />
      ) : null}
    >
      <GradeEstatisticas>
        <Estatistica icone="checkmark-done-outline" valor={`${lancadas.length}/${linhas.length}`} rotulo="Lançadas" cor={pendentes.length ? Cores.alerta : Cores.sucesso} />
        <Estatistica icone="stats-chart-outline" valor={formatarNota(media)} rotulo="Média" cor={corDaNota(media, Cores)} />
        <Estatistica icone="trophy-outline" valor={notas.length ? formatarNota(Math.max(...notas)) : '—'} rotulo="Maior nota" cor={Cores.azul} />
      </GradeEstatisticas>

      <Cartao style={e.info}>
        <Text style={e.infoTexto}>
          Avaliada por <Text style={e.forte}>{MODOS[avaliacao.modo] || 'Nota'}</Text> · {avaliacao.trimestre}º trimestre · peso {formatarNota(avaliacao.peso)}
        </Text>
        <Botao
          compacto
          variante="secundario"
          icone="list-outline"
          titulo={avaliacao.questoes.length ? `${avaliacao.questoes.length} questões` : 'Cadastrar questões'}
          aoPressionar={() => router.navigate(`/professor/questoes-avaliacao/${avaliacao.id}`)}
        />
      </Cartao>
      {avaliacao.descricao ? <Text style={e.descricao}>{avaliacao.descricao}</Text> : null}

      <Abas
        abas={[
          { valor: 'todos', rotulo: 'Todos', contagem: linhas.length },
          { valor: 'pendentes', rotulo: 'Pendentes', contagem: pendentes.length },
          { valor: 'lancadas', rotulo: 'Lançadas', contagem: lancadas.length },
        ]}
        valor={filtro}
        aoMudar={setFiltro}
      />

      {visiveis.length === 0 ? (
        <EstadoVazio
          icone={filtro === 'pendentes' ? 'checkmark-done-outline' : 'people-outline'}
          titulo={filtro === 'pendentes' ? 'Tudo corrigido!' : linhas.length ? 'Nenhuma nota lançada' : 'Turma sem alunos'}
        />
      ) : visiveis.map(({ aluno, resultado, nota, mencao }) => {
        const definicao = mencoes.find((m) => m.codigo === mencao);
        return (
          <LinhaLista
            key={aluno.id}
            titulo={aluno.nome}
            subtitulo={resultado ? (resultado.observacao ? resultado.observacao : 'Nota lançada') : 'Pendente'}
            cor={resultado ? corDaNota(nota, Cores) : Cores.textoFraco}
            direita={resultado ? (
              <View style={e.direita}>
                {avaliacao.modo !== 'qualitativo' ? <Text style={[e.nota, { color: corDaNota(nota, Cores) }]}>{formatarNota(nota)}</Text> : null}
                {avaliacao.modo !== 'quantitativo' ? <MencaoBadge codigo={mencao} cor={definicao?.cor} /> : null}
              </View>
            ) : <View style={e.pendente}><Text style={e.pendenteTexto}>Lançar</Text></View>}
            aoPressionar={() => abrirAluno(aluno.id)}
          />
        );
      })}

      <FormularioAvaliacao visivel={editando} aoFechar={() => setEditando(false)} avaliacao={avaliacao} />
      <PainelExportar
        visivel={exportando}
        aoFechar={() => setExportando(false)}
        titulo={`Notas ${avaliacao.titulo}`}
        subtitulo={turma?.nome}
        gerarTabelas={() => {
          const [tabela] = montarTabelas(['notas'], dados, { turmaIds: [avaliacao.turmaId] });
          return [{ ...tabela, linhas: tabela.linhas.filter((r) => idsIguais(r.avaliacaoId, avaliacao.id)) }];
        }}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  info: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md, paddingVertical: Espaco.md },
  infoTexto: { flex: 1, fontSize: 13, color: Cores.textoClaro, lineHeight: 19 },
  forte: { fontWeight: '800', color: Cores.texto },
  descricao: { fontSize: 14, color: Cores.textoClaro, lineHeight: 20, paddingHorizontal: Espaco.xs },
  direita: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  nota: { fontSize: 18, fontWeight: '800' },
  pendente: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: Raio.total, backgroundColor: comAlfa(Cores.alerta, 0.14) },
  pendenteTexto: { fontSize: 12, fontWeight: '800', color: Cores.alerta },
});
