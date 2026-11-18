import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Cores, Espaco, Raio, comAlfa,
} from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { usePreferencias } from '../../contextos/ContextoPreferencias';
import { useToast } from '../../contextos/ContextoToast';
import {
  notaDoResultado, mencaoPorNota, observacaoAutomatica, corDaNota, formatarNota,
} from '../../util/desempenho';
import Tela, { useVoltar } from '../../componentes/Tela';
import Cartao, { Secao } from '../../componentes/Cartao';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import EstadoVazio from '../../componentes/EstadoVazio';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';
import { idsIguais } from '../../util/ids';

const lerNota = (texto) => {
  const n = Number(String(texto).replace(',', '.'));
  return String(texto).trim() === '' || !Number.isFinite(n) ? null : n;
};

// O formulário só monta com os dados já carregados (o estado inicial vem deles);
// a chave força um formulário novo a cada aluno (inclusive ao avançar para o próximo).
export default function TelaResultadoAluno() {
  const { avaliacaoId, alunoId } = useLocalSearchParams();
  const { carregandoInicial } = useDados();
  if (carregandoInicial) return <Tela titulo="Lançar nota" podeVoltar />;
  return <FormularioResultado key={`${avaliacaoId}-${alunoId}`} avaliacaoId={avaliacaoId} alunoId={alunoId} />;
}

function FormularioResultado({ avaliacaoId, alunoId }) {
  const router = useRouter();
  const voltar = useVoltar();
  const { mostrarToast } = useToast();
  const { preferencias } = usePreferencias();
  const {
    buscarAvaliacaoPorId, buscarResultadoPorAvaliacaoEAluno, buscarAlunoPorId, buscarAlunosPorTurma,
    buscarResultadosPorAvaliacao, mencoes, salvarResultado,
  } = useDados();

  const avaliacao = buscarAvaliacaoPorId(avaliacaoId);
  const aluno = buscarAlunoPorId(alunoId);
  const resultado = buscarResultadoPorAvaliacaoEAluno(avaliacaoId, alunoId);
  const questoes = avaliacao?.questoes || [];
  const modo = avaliacao?.modo || 'quantitativo';
  const usaNota = modo !== 'qualitativo';
  const usaMencao = modo !== 'quantitativo';
  const mencoesOrdenadas = useMemo(() => [...mencoes].sort((a, b) => a.notaMin - b.notaMin), [mencoes]);

  const [respostas, setRespostas] = useState(() => questoes.map((_, i) => Boolean(resultado?.respostas?.[i])));
  const notaInicial = notaDoResultado(resultado);
  const [nota, setNota] = useState(notaInicial === null ? '' : formatarNota(notaInicial));
  const [notaManual, setNotaManual] = useState(resultado?.notaManual !== null && resultado?.notaManual !== undefined);
  const [mencao, setMencao] = useState(resultado?.mencao || null);
  const [observacao, setObservacao] = useState(() => {
    if (resultado?.observacao || !preferencias.obsAuto || notaInicial === null) return resultado?.observacao || '';
    return observacaoAutomatica({ nome: aluno?.nome, nota: notaInicial, acertos: respostas.filter(Boolean).length, total: questoes.length });
  });
  const [sujo, setSujo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [sairSemSalvar, setSairSemSalvar] = useState(false);

  if (!avaliacao || !aluno) {
    return <Tela titulo="Lançar nota" podeVoltar><EstadoVazio icone="alert-circle-outline" titulo="Aluno ou avaliação não encontrados" /></Tela>;
  }

  const acertos = respostas.filter(Boolean).length;
  const notaPorQuestoes = questoes.length ? Number(((acertos / questoes.length) * 10).toFixed(1)) : null;
  const notaAtual = usaNota ? lerNota(nota) : notaPorQuestoes;
  const mencaoSugerida = mencaoPorNota(notaAtual, mencoes);
  const mencaoFinal = mencao || mencaoSugerida?.codigo || null;

  // Fila de alunos da turma (ordem alfabética) para navegar e avançar.
  const fila = [...buscarAlunosPorTurma(avaliacao.turmaId)].sort((a, b) => a.nome.localeCompare(b.nome));
  const posicao = fila.findIndex((a) => idsIguais(a.id, aluno.id));
  const irPara = (outro) => router.replace(`/professor/resultado-aluno/${avaliacao.id}/${outro.id}`);

  const marcar = () => { setSujo(true); setErro(''); };

  const alternarQuestao = (indice) => {
    const novas = respostas.map((v, i) => (i === indice ? !v : v));
    setRespostas(novas);
    if (usaNota && !notaManual) {
      setNota(formatarNota(Number(((novas.filter(Boolean).length / novas.length) * 10).toFixed(1))));
    }
    marcar();
  };

  const ajustarNota = (delta) => {
    const atual = lerNota(nota) ?? 0;
    setNota(formatarNota(Math.max(0, Math.min(10, Number((atual + delta).toFixed(1))))));
    setNotaManual(true);
    marcar();
  };

  const salvar = async () => {
    if (usaNota && (notaAtual === null || notaAtual < 0 || notaAtual > 10)) {
      setErro('Informe uma nota entre 0 e 10.');
      return;
    }
    if (!usaNota && !mencaoFinal) {
      setErro('Escolha uma menção.');
      return;
    }
    setSalvando(true);
    try {
      await salvarResultado(avaliacao.id, aluno.id, {
        notaManual: usaNota ? notaAtual : null,
        mencao: usaMencao ? mencaoFinal : null,
        faltas: resultado?.faltas || 0,
        observacao: observacao.trim(),
        respostas: questoes.length ? respostas : undefined,
      });
      setSujo(false);
      const resultadosDaAvaliacao = buscarResultadosPorAvaliacao(avaliacao.id);
      const proximo = fila.find((a, i) => i > posicao && !resultadosDaAvaliacao.some((r) => idsIguais(r.alunoId, a.id)))
        || fila.find((a) => !idsIguais(a.id, aluno.id) && !resultadosDaAvaliacao.some((r) => idsIguais(r.alunoId, a.id)));
      if (preferencias.avancarAposSalvar && proximo) {
        mostrarToast(`Nota de ${aluno.nome.split(' ')[0]} salva. Próximo: ${proximo.nome.split(' ')[0]}.`);
        irPara(proximo);
      } else {
        mostrarToast(proximo ? 'Nota salva.' : 'Nota salva. Todos os alunos foram corrigidos!');
        voltar();
      }
    } catch (falha) {
      setErro(falha.message || 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  const corNota = corDaNota(notaAtual, Cores);

  return (
    <Tela
      titulo={aluno.nome}
      subtitulo={`${avaliacao.titulo} · ${posicao + 1} de ${fila.length}`}
      podeVoltar
      aoVoltar={() => (sujo ? setSairSemSalvar(true) : voltar())}
      rodape={(
        <View style={e.rodape}>
          {erro ? <Text style={e.erro}>{erro}</Text> : null}
          <View style={e.rodapeLinha}>
            <Botao icone="chevron-back" variante="secundario" desabilitado={posicao <= 0 || sujo} aoPressionar={() => irPara(fila[posicao - 1])} style={e.navegar} />
            <Botao titulo={resultado ? 'Salvar alterações' : 'Salvar nota'} icone="checkmark" carregando={salvando} aoPressionar={salvar} style={{ flex: 1 }} />
            <Botao icone="chevron-forward" variante="secundario" desabilitado={posicao >= fila.length - 1 || sujo} aoPressionar={() => irPara(fila[posicao + 1])} style={e.navegar} />
          </View>
        </View>
      )}
    >
      {questoes.length ? (
        <>
          <Secao titulo={`Questões · ${acertos}/${questoes.length} certas`} acao={respostas.every(Boolean) ? 'Desmarcar todas' : 'Marcar todas'} aoPressionarAcao={() => {
            const todas = !respostas.every(Boolean);
            setRespostas(questoes.map(() => todas));
            if (usaNota && !notaManual) setNota(formatarNota(todas ? 10 : 0));
            marcar();
          }}
          />
          <View style={e.questoes}>
            {questoes.map((questao, i) => (
              <Pressable
                key={questao.id}
                onPress={() => alternarQuestao(i)}
                style={[e.questao, respostas[i] ? e.certa : e.errada]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: respostas[i] }}
                accessibilityLabel={`Questão ${i + 1}: ${questao.enunciado}`}
              >
                <Ionicons name={respostas[i] ? 'checkmark' : 'close'} size={16} color={respostas[i] ? Cores.sucesso : Cores.perigo} />
                <Text style={[e.questaoNumero, { color: respostas[i] ? Cores.sucesso : Cores.perigo }]}>{i + 1}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      {usaNota ? (
        <Cartao>
          <Text style={e.rotulo}>Nota (0 a 10)</Text>
          <View style={e.notaLinha}>
            <Botao icone="remove" variante="secundario" compacto aoPressionar={() => ajustarNota(-0.5)} />
            <Campo
              valor={nota}
              aoMudar={(v) => { setNota(v.replace(/[^0-9.,]/g, '')); setNotaManual(true); marcar(); }}
              tipoTeclado="decimal-pad"
              placeholder="—"
              style={e.notaCampo}
              maxLength={4}
              textAlign="center"
            />
            <Botao icone="add" variante="secundario" compacto aoPressionar={() => ajustarNota(0.5)} />
            <View style={[e.notaSelo, { backgroundColor: comAlfa(corNota, 0.12) }]}>
              <Text style={[e.notaGrande, { color: corNota }]}>{formatarNota(notaAtual)}</Text>
            </View>
          </View>
          {questoes.length && notaManual && notaPorQuestoes !== notaAtual ? (
            <Pressable onPress={() => { setNota(formatarNota(notaPorQuestoes)); setNotaManual(false); marcar(); }} hitSlop={6}>
              <Text style={e.sugestao}>Usar nota pelas questões: {formatarNota(notaPorQuestoes)}</Text>
            </Pressable>
          ) : null}
        </Cartao>
      ) : null}

      {usaMencao ? (
        <Cartao>
          <Text style={e.rotulo}>Menção{mencao ? '' : mencaoSugerida ? ' (sugerida pela nota)' : ''}</Text>
          <View style={e.mencoes}>
            {mencoesOrdenadas.map((m) => {
              const ativa = mencaoFinal === m.codigo;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => { setMencao(ativa && mencao ? null : m.codigo); marcar(); }}
                  style={[e.mencao, { borderColor: m.cor }, ativa && { backgroundColor: m.cor }]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: ativa }}
                  accessibilityLabel={`${m.codigo}: ${m.nome}`}
                >
                  <Text style={[e.mencaoCodigo, { color: ativa ? Cores.branco : m.cor }]}>{m.codigo}</Text>
                  <Text style={[e.mencaoNome, { color: ativa ? Cores.branco : Cores.textoClaro }]} numberOfLines={2}>{m.nome}</Text>
                </Pressable>
              );
            })}
          </View>
          {mencoes.length === 0 ? <Text style={e.sugestao}>Nenhuma menção cadastrada na escala da escola.</Text> : null}
        </Cartao>
      ) : null}

      <Cartao>
        <View style={e.obsTopo}>
          <Text style={e.rotulo}>Observação para o aluno</Text>
          <Pressable
            onPress={() => { setObservacao(observacaoAutomatica({ nome: aluno.nome, nota: notaAtual, acertos, total: questoes.length })); marcar(); }}
            hitSlop={8}
            accessibilityRole="button"
            style={e.gerar}
          >
            <Ionicons name="sparkles-outline" size={15} color={Cores.roxo} />
            <Text style={e.gerarTexto}>Sugerir</Text>
          </Pressable>
        </View>
        <Campo
          valor={observacao}
          aoMudar={(v) => { setObservacao(v); marcar(); }}
          placeholder="Pontos fortes, o que melhorar, próximos passos..."
          multiline
          style={{ marginBottom: 0 }}
        />
      </Cartao>

      <PopupConfirmacao
        visivel={sairSemSalvar}
        titulo="Descartar alterações?"
        mensagem="A nota deste aluno ainda não foi salva."
        textoConfirmar="Descartar"
        textoCancelar="Continuar editando"
        perigo
        aoCancelar={() => setSairSemSalvar(false)}
        aoConfirmar={() => { setSairSemSalvar(false); voltar(); }}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  rotulo: { fontSize: 13, fontWeight: '700', color: Cores.textoClaro, marginBottom: Espaco.sm },
  questoes: { flexDirection: 'row', flexWrap: 'wrap', gap: Espaco.sm },
  questao: {
    width: 58, height: 52, borderRadius: Raio.md, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 2,
  },
  certa: { borderColor: Cores.sucesso, backgroundColor: comAlfa(Cores.sucesso, 0.08) },
  errada: { borderColor: comAlfa(Cores.perigo, 0.5), backgroundColor: comAlfa(Cores.perigo, 0.05) },
  questaoNumero: { fontSize: 16, fontWeight: '800' },
  notaLinha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  notaCampo: { width: 76, marginBottom: 0 },
  notaSelo: { flex: 1, height: 50, borderRadius: Raio.md, alignItems: 'center', justifyContent: 'center' },
  notaGrande: { fontSize: 26, fontWeight: '900' },
  sugestao: { fontSize: 13, color: Cores.primaria, fontWeight: '700', marginTop: Espaco.sm },
  mencoes: { flexDirection: 'row', flexWrap: 'wrap', gap: Espaco.sm },
  mencao: {
    width: '48%', flexGrow: 1, borderWidth: 2, borderRadius: Raio.md, padding: Espaco.sm, minHeight: 64,
  },
  mencaoCodigo: { fontSize: 18, fontWeight: '900' },
  mencaoNome: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  obsTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gerar: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Espaco.sm,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: Raio.total, backgroundColor: comAlfa(Cores.roxo, 0.1),
  },
  gerarTexto: { fontSize: 13, fontWeight: '800', color: Cores.roxo },
  rodape: { gap: Espaco.sm },
  rodapeLinha: { flexDirection: 'row', gap: Espaco.sm },
  navegar: { width: 54, paddingHorizontal: 0 },
  erro: { color: Cores.perigo, fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
