import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores, Espaco, Raio, comAlfa } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useToast } from '../../contextos/ContextoToast';
import { api } from '../../servicos/api';
import { formatarData, formatarDataCurta } from '../../util/datas';
import {
  calcularBoletim, corDaNota, formatarNota, mencaoDoResultado, notaDoResultado, TRIMESTRES,
} from '../../util/desempenho';
import Tela from '../../componentes/Tela';
import Cartao, { Secao } from '../../componentes/Cartao';
import Avatar from '../../componentes/Avatar';
import Botao from '../../componentes/Botao';
import Campo from '../../componentes/Campo';
import LinhaLista from '../../componentes/LinhaLista';
import EstadoVazio from '../../componentes/EstadoVazio';
import MencaoBadge from '../../componentes/MencaoBadge';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';
import { SeletorOpcao } from '../../componentes/Seletores';
import { idsIguais } from '../../util/ids';

const CATEGORIAS = [
  { valor: 'geral', rotulo: 'Geral', icone: 'chatbubble-outline', cor: Cores.azul },
  { valor: 'elogio', rotulo: 'Elogio', icone: 'thumbs-up-outline', cor: Cores.sucesso },
  { valor: 'atencao', rotulo: 'Atenção', icone: 'alert-circle-outline', cor: Cores.alerta },
];
const soDigitos = (texto) => String(texto || '').replace(/\D/g, '');

export default function TelaPerfilAluno() {
  const router = useRouter();
  const { alunoId } = useLocalSearchParams();
  const { usuario } = useAutenticacao();
  const { mostrarToast } = useToast();
  const {
    buscarAlunoPorId, buscarTurmaPorId, buscarAvaliacoesPorTurma, buscarFrequenciasPorTurma,
    resultados, mencoes, professores,
  } = useDados();

  const [feedbacks, setFeedbacks] = useState([]);
  const [carregandoFeedbacks, setCarregandoFeedbacks] = useState(true);
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('geral');
  const [enviando, setEnviando] = useState(false);
  const [excluir, setExcluir] = useState(null);

  const aluno = buscarAlunoPorId(alunoId);
  const turma = aluno ? buscarTurmaPorId(aluno.turmaId) : null;
  const avaliacoes = useMemo(() => (turma ? buscarAvaliacoesPorTurma(turma.id) : []), [turma, buscarAvaliacoesPorTurma]);
  const frequencias = useMemo(() => (turma ? buscarFrequenciasPorTurma(turma.id) : []), [turma, buscarFrequenciasPorTurma]);

  const carregarFeedbacks = useCallback(async () => {
    try {
      setFeedbacks(await api.get(`/feedbacks?aluno_id=${alunoId}`));
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível carregar os feedbacks.', 'erro');
    } finally {
      setCarregandoFeedbacks(false);
    }
  }, [alunoId, mostrarToast]);

  useEffect(() => { carregarFeedbacks(); }, [carregarFeedbacks]);

  const desempenho = useMemo(() => {
    if (!aluno) return null;
    const base = { alunos: [aluno], avaliacoes, resultados, frequencias };
    return {
      anual: calcularBoletim(base)[0],
      porTrimestre: TRIMESTRES.map((t) => ({ trimestre: t, ...calcularBoletim({ ...base, trimestre: t })[0] })),
    };
  }, [aluno, avaliacoes, resultados, frequencias]);

  if (!aluno) {
    return <Tela titulo="Aluno" podeVoltar><EstadoVazio icone="alert-circle-outline" titulo="Aluno não encontrado" /></Tela>;
  }

  const historico = avaliacoes
    .map((avaliacao) => ({ avaliacao, resultado: resultados.find((r) => idsIguais(r.avaliacaoId, avaliacao.id) && idsIguais(r.alunoId, aluno.id)) }))
    .filter((h) => h.resultado)
    .sort((a, b) => String(b.avaliacao.data).localeCompare(String(a.avaliacao.data)));
  const faltasRecentes = frequencias
    .filter((f) => idsIguais(f.alunoId, aluno.id) && !f.presente)
    .sort((a, b) => b.data.localeCompare(a.data));
  const telefone = soDigitos(aluno.responsavelContato);

  const enviarFeedback = async () => {
    if (!texto.trim()) return;
    setEnviando(true);
    try {
      const criado = await api.post('/feedbacks', {
        aluno_id: aluno.id, professor_id: usuario.id, texto: texto.trim(), categoria, auto_gerado: 0,
      });
      setFeedbacks((lista) => [criado, ...lista]);
      setTexto('');
      mostrarToast('Feedback registrado.');
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível salvar.', 'erro');
    } finally {
      setEnviando(false);
    }
  };

  const abrir = (url) => Linking.openURL(url).catch(() => mostrarToast('Nenhum app disponível para isso.', 'erro'));

  return (
    <Tela titulo={aluno.nome} subtitulo={`${turma?.nome || 'Sem turma'} · Matrícula ${aluno.matricula}`} podeVoltar>
      <Cartao style={e.topo}>
        <Avatar nome={aluno.nome} tamanho={60} cor={corDaNota(desempenho.anual.media, Cores)} />
        <View style={{ flex: 1, gap: 2 }}>
          {aluno.dataNascimento ? <Text style={e.info}>Nascimento: {formatarData(aluno.dataNascimento)}</Text> : null}
          {aluno.email ? <Text style={e.info}>{aluno.email}</Text> : null}
          {aluno.responsavelNome ? <Text style={e.info}>Responsável: <Text style={e.forte}>{aluno.responsavelNome}</Text></Text> : null}
          {aluno.responsavelContato ? <Text style={e.info}>{aluno.responsavelContato}</Text> : null}
        </View>
      </Cartao>
      {telefone.length >= 10 ? (
        <View style={e.contatos}>
          <Botao compacto variante="secundario" icone="call-outline" titulo="Ligar" aoPressionar={() => abrir(`tel:${telefone}`)} style={{ flex: 1 }} />
          <Botao compacto variante="secundario" icone="logo-whatsapp" titulo="WhatsApp" cor={Cores.verde} aoPressionar={() => abrir(`https://wa.me/55${telefone}`)} style={{ flex: 1 }} />
          {aluno.email ? <Botao compacto variante="secundario" icone="mail-outline" titulo="E-mail" cor={Cores.azul} aoPressionar={() => abrir(`mailto:${aluno.email}`)} style={{ flex: 1 }} /> : null}
        </View>
      ) : null}

      <Secao titulo="Desempenho" acao={turma ? 'Boletim da turma' : null} aoPressionarAcao={() => router.navigate(`/professor/boletim/${turma.id}`)} />
      <View style={e.trimestres}>
        {desempenho.porTrimestre.map((t) => (
          <View key={t.trimestre} style={[e.trimestre, { backgroundColor: comAlfa(corDaNota(t.media, Cores), 0.1) }]}>
            <Text style={e.trimestreRotulo}>{t.trimestre}º tri</Text>
            <Text style={[e.trimestreValor, { color: corDaNota(t.media, Cores) }]}>{formatarNota(t.media)}</Text>
          </View>
        ))}
        <View style={[e.trimestre, e.anual]}>
          <Text style={[e.trimestreRotulo, { color: Cores.branco }]}>Ano</Text>
          <Text style={[e.trimestreValor, { color: Cores.branco }]}>{formatarNota(desempenho.anual.media)}</Text>
        </View>
      </View>
      <Cartao style={e.frequencia}>
        <Ionicons name="checkmark-done-outline" size={22} color={Cores.verde} />
        <View style={{ flex: 1 }}>
          <Text style={e.forte}>
            {desempenho.anual.percentual === null ? 'Sem chamada registrada' : `${desempenho.anual.percentual}% de presença`}
          </Text>
          <Text style={e.info}>
            {desempenho.anual.aulas} aula(s) · {desempenho.anual.faltas} falta(s)
            {faltasRecentes.length ? ` · última em ${formatarDataCurta(faltasRecentes[0].data)}` : ''}
          </Text>
        </View>
      </Cartao>

      <Secao titulo="Notas" />
      {historico.length === 0 ? (
        <EstadoVazio icone="document-text-outline" titulo="Nenhuma nota lançada" />
      ) : historico.map(({ avaliacao, resultado }) => {
        const nota = notaDoResultado(resultado);
        const codigo = mencaoDoResultado(resultado, mencoes);
        return (
          <LinhaLista
            key={avaliacao.id}
            semAvatar
            titulo={avaliacao.titulo}
            subtitulo={resultado.observacao || formatarDataCurta(avaliacao.data)}
            detalhe={`${formatarDataCurta(avaliacao.data)} · ${avaliacao.trimestre}º tri`}
            direita={(
              <View style={e.notaDireita}>
                {avaliacao.modo !== 'qualitativo' ? <Text style={[e.nota, { color: corDaNota(nota, Cores) }]}>{formatarNota(nota)}</Text> : null}
                {avaliacao.modo !== 'quantitativo' ? <MencaoBadge codigo={codigo} cor={mencoes.find((m) => m.codigo === codigo)?.cor} /> : null}
              </View>
            )}
            aoPressionar={() => router.navigate(`/professor/resultado-aluno/${avaliacao.id}/${aluno.id}`)}
          />
        );
      })}

      <Secao titulo="Feedbacks e ocorrências" />
      <Cartao>
        <SeletorOpcao
          opcoes={CATEGORIAS}
          valor={categoria}
          aoSelecionar={setCategoria}
          cor={CATEGORIAS.find((c) => c.valor === categoria)?.cor}
        />
        <Campo valor={texto} aoMudar={setTexto} placeholder="Escreva um feedback para o aluno ou registre uma ocorrência" multiline />
        <Botao titulo="Registrar" icone="send-outline" carregando={enviando} desabilitado={!texto.trim()} aoPressionar={enviarFeedback} />
      </Cartao>
      {carregandoFeedbacks ? <Text style={e.info}>Carregando…</Text> : feedbacks.map((fb) => {
        const cat = CATEGORIAS.find((c) => c.valor === fb.categoria) || CATEGORIAS[0];
        const autor = professores.find((p) => idsIguais(p.id, fb.professor_id))?.nome || (idsIguais(fb.professor_id, usuario.id) ? 'Você' : 'Equipe');
        return (
          <Cartao key={fb.id} aoSegurar={idsIguais(fb.professor_id, usuario.id) ? () => setExcluir(fb) : undefined}>
            <View style={e.feedbackTopo}>
              <View style={[e.categoria, { backgroundColor: comAlfa(cat.cor, 0.12) }]}>
                <Ionicons name={cat.icone} size={13} color={cat.cor} />
                <Text style={[e.categoriaTexto, { color: cat.cor }]}>{cat.rotulo}</Text>
              </View>
              <Text style={e.feedbackMeta}>{autor} · {formatarData(fb.created_at)}</Text>
            </View>
            <Text style={e.feedbackTexto}>{fb.texto}</Text>
          </Cartao>
        );
      })}

      <PopupConfirmacao
        visivel={Boolean(excluir)}
        titulo="Excluir feedback?"
        mensagem={excluir?.texto}
        textoConfirmar="Excluir"
        perigo
        aoCancelar={() => setExcluir(null)}
        aoConfirmar={async () => {
          try {
            await api.del(`/feedbacks/${excluir.id}`);
            setFeedbacks((lista) => lista.filter((f) => f.id !== excluir.id));
            mostrarToast('Feedback excluído.');
          } catch (erro) {
            mostrarToast(erro.message, 'erro');
          }
          setExcluir(null);
        }}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  topo: { flexDirection: 'row', alignItems: 'center', gap: Espaco.lg },
  info: { fontSize: 13, color: Cores.textoClaro },
  forte: { fontWeight: '700', color: Cores.texto, fontSize: 14 },
  contatos: { flexDirection: 'row', gap: Espaco.sm },
  trimestres: { flexDirection: 'row', gap: Espaco.sm },
  trimestre: { flex: 1, borderRadius: Raio.md, paddingVertical: Espaco.md, alignItems: 'center' },
  anual: { backgroundColor: Cores.primaria },
  trimestreRotulo: { fontSize: 12, fontWeight: '700', color: Cores.textoClaro },
  trimestreValor: { fontSize: 20, fontWeight: '900', marginTop: 2 },
  frequencia: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  notaDireita: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  nota: { fontSize: 18, fontWeight: '800' },
  feedbackTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Espaco.sm },
  categoria: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Raio.total },
  categoriaTexto: { fontSize: 12, fontWeight: '800' },
  feedbackMeta: { fontSize: 12, color: Cores.textoFraco },
  feedbackTexto: { fontSize: 15, color: Cores.texto, lineHeight: 21 },
});
