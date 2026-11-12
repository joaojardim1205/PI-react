import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores, Espaco, Raio, comAlfa } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useToast } from '../../contextos/ContextoToast';
import { hojeISO, formatarData, formatarDataCurta } from '../../util/datas';
import {
  calcularBoletim, corDaNota, formatarNota, mediaPonderada,
} from '../../util/desempenho';
import { montarTabelas, CONJUNTOS } from '../../util/tabelasExportacao';
import Tela from '../../componentes/Tela';
import Cartao from '../../componentes/Cartao';
import Abas from '../../componentes/Abas';
import LinhaLista from '../../componentes/LinhaLista';
import EstadoVazio from '../../componentes/EstadoVazio';
import Estatistica, { GradeEstatisticas } from '../../componentes/Estatistica';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import ModalFormulario, { MenuAcoes } from '../../componentes/ModalFormulario';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';
import { SeletorData } from '../../componentes/Seletores';
import FormularioAvaliacao from '../../componentes/FormularioAvaliacao';
import PainelExportar from '../../componentes/PainelExportar';
import GruposTurma from '../../componentes/GruposTurma';
import { idsIguais } from '../../util/ids';

const AULA_VAZIA = () => ({ titulo: '', descricao: '', link: '', dataAula: hojeISO() });

export default function TelaTurma() {
  const router = useRouter();
  const { turmaId } = useLocalSearchParams();
  const { mostrarToast } = useToast();
  const dados = useDados();
  const {
    buscarTurmaPorId, buscarAlunosPorTurma, buscarAvaliacoesPorTurma, buscarConteudosPorTurma,
    buscarFrequenciasPorTurma, buscarTipoPorId, resultados, atualizarTurma, removerAvaliacao,
    adicionarConteudo, atualizarConteudo, removerConteudo, buscarGruposPorTurma,
  } = dados;

  const [aba, setAba] = useState('avaliacoes');
  const [formAvaliacao, setFormAvaliacao] = useState(null); // null fechado, {} nova, avaliacao edição
  const [menuAvaliacao, setMenuAvaliacao] = useState(null);
  const [excluirAvaliacao, setExcluirAvaliacao] = useState(null);
  const [aula, setAula] = useState(null); // null fechado; { id? ... } edição/nova
  const [excluirAula, setExcluirAula] = useState(null);
  const [salvandoAula, setSalvandoAula] = useState(false);
  const [editarTurma, setEditarTurma] = useState(null);
  const [exportando, setExportando] = useState(false);

  const turma = buscarTurmaPorId(turmaId);
  const alunos = buscarAlunosPorTurma(turmaId);
  const avaliacoes = useMemo(
    () => [...buscarAvaliacoesPorTurma(turmaId)].sort((a, b) => String(b.data).localeCompare(String(a.data))),
    [buscarAvaliacoesPorTurma, turmaId]
  );
  const aulas = buscarConteudosPorTurma(turmaId);
  const frequencias = buscarFrequenciasPorTurma(turmaId);

  const boletim = useMemo(
    () => calcularBoletim({ alunos, avaliacoes, resultados, frequencias }),
    [alunos, avaliacoes, resultados, frequencias]
  );

  if (!turma) {
    return (
      <Tela titulo="Turma" podeVoltar>
        <EstadoVazio icone="alert-circle-outline" titulo="Turma não encontrada" mensagem="Ela pode ter sido desativada pela coordenação." />
      </Tela>
    );
  }

  const mediaTurma = mediaPonderada(boletim.map((l) => ({ nota: l.media, peso: 1 })));
  const comFrequencia = boletim.filter((l) => l.percentual !== null);
  const frequenciaTurma = comFrequencia.length
    ? Math.round(comFrequencia.reduce((s, l) => s + l.percentual, 0) / comFrequencia.length) : null;
  const chamadaHoje = frequencias.some((f) => f.data === hojeISO());

  const salvarAula = async () => {
    if (!aula.titulo.trim()) { mostrarToast('Dê um título para a aula.', 'erro'); return; }
    setSalvandoAula(true);
    try {
      const conteudo = {
        turmaId, titulo: aula.titulo.trim(), descricao: aula.descricao.trim(), link: aula.link.trim(), dataAula: aula.dataAula,
      };
      if (aula.id) await atualizarConteudo(aula.id, conteudo);
      else await adicionarConteudo(conteudo);
      mostrarToast(aula.id ? 'Aula atualizada.' : 'Aula registrada no diário.');
      setAula(null);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível salvar.', 'erro');
    } finally {
      setSalvandoAula(false);
    }
  };

  const salvarTurma = async () => {
    try {
      await atualizarTurma(turma.id, { ...turma, ...editarTurma, nome: editarTurma.nome.trim() });
      mostrarToast('Turma atualizada.');
      setEditarTurma(null);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível salvar.', 'erro');
    }
  };

  const atalhos = [
    {
      icone: chamadaHoje ? 'checkmark-done' : 'checkbox-outline',
      rotulo: chamadaHoje ? 'Chamada ✓' : 'Chamada',
      cor: Cores.verde,
      acao: () => router.navigate(`/professor/chamada/${turma.id}`),
    },
    { icone: 'school-outline', rotulo: 'Boletim', cor: Cores.roxo, acao: () => router.navigate(`/professor/boletim/${turma.id}`) },
    { icone: 'add-circle-outline', rotulo: 'Avaliação', cor: Cores.azul, acao: () => setFormAvaliacao({}) },
    { icone: 'journal-outline', rotulo: 'Aula', cor: Cores.laranja, acao: () => setAula(AULA_VAZIA()) },
  ];

  return (
    <Tela
      titulo={turma.nome}
      subtitulo={[turma.serie, turma.periodo, turma.anoLetivo].filter(Boolean).join(' · ') || 'Turma'}
      podeVoltar
      acoes={[
        { icone: 'share-outline', rotulo: 'Exportar dados da turma', aoPressionar: () => setExportando(true) },
        { icone: 'create-outline', rotulo: 'Editar turma', aoPressionar: () => setEditarTurma({ nome: turma.nome, serie: turma.serie, periodo: turma.periodo }) },
      ]}
    >
      <GradeEstatisticas>
        <Estatistica icone="people-outline" valor={alunos.length} rotulo="Alunos" />
        <Estatistica icone="stats-chart-outline" valor={formatarNota(mediaTurma)} rotulo="Média geral" cor={corDaNota(mediaTurma, Cores)} />
        <Estatistica icone="checkmark-done-outline" valor={frequenciaTurma === null ? '—' : `${frequenciaTurma}%`} rotulo="Frequência" cor={Cores.verde} />
      </GradeEstatisticas>

      <View style={e.atalhos}>
        {atalhos.map((a) => (
          <Pressable key={a.rotulo} onPress={a.acao} style={({ pressed }) => [e.atalho, pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel={a.rotulo}>
            <View style={[e.atalhoIcone, { backgroundColor: comAlfa(a.cor, 0.14) }]}>
              <Ionicons name={a.icone} size={22} color={a.cor} />
            </View>
            <Text style={e.atalhoTexto}>{a.rotulo}</Text>
          </Pressable>
        ))}
      </View>

      <Abas
        abas={[
          { valor: 'avaliacoes', rotulo: 'Avaliações', contagem: avaliacoes.length },
          { valor: 'alunos', rotulo: 'Alunos', contagem: alunos.length },
          { valor: 'diario', rotulo: 'Diário', contagem: aulas.length },
          { valor: 'grupos', rotulo: 'Grupos', contagem: buscarGruposPorTurma(turmaId).length },
        ]}
        valor={aba}
        aoMudar={setAba}
      />

      {aba === 'avaliacoes' && (avaliacoes.length === 0 ? (
        <EstadoVazio icone="document-text-outline" titulo="Nenhuma avaliação" mensagem="Crie a primeira avaliação desta turma." acao={{ titulo: 'Nova avaliação', icone: 'add', aoPressionar: () => setFormAvaliacao({}) }} />
      ) : avaliacoes.map((a) => {
        const tipo = buscarTipoPorId(a.tipo);
        const lancadas = resultados.filter((r) => idsIguais(r.avaliacaoId, a.id)).length;
        return (
          <LinhaLista
            key={a.id}
            icone={tipo?.icone || 'document-text-outline'}
            cor={tipo?.cor || Cores.azul}
            titulo={a.titulo}
            subtitulo={`${formatarDataCurta(a.data)} · ${tipo?.nome || 'Avaliação'} · ${a.trimestre}º tri`}
            detalhe={`${lancadas}/${alunos.length} notas lançadas · segure para mais opções`}
            aoPressionar={() => router.navigate(`/professor/notas-avaliacao/${a.id}`)}
            aoSegurar={() => setMenuAvaliacao(a)}
          />
        );
      }))}

      {aba === 'alunos' && (alunos.length === 0 ? (
        <EstadoVazio icone="people-outline" titulo="Turma sem alunos" mensagem="A coordenação matricula os alunos nas turmas." />
      ) : boletim.map((linha) => (
        <LinhaLista
          key={linha.aluno.id}
          titulo={linha.aluno.nome}
          subtitulo={`Matrícula ${linha.aluno.matricula}${linha.percentual !== null ? ` · ${linha.percentual}% de presença` : ''}`}
          direita={<Text style={[e.media, { color: corDaNota(linha.media, Cores) }]}>{formatarNota(linha.media)}</Text>}
          aoPressionar={() => router.navigate(`/professor/perfil-aluno/${linha.aluno.id}`)}
        />
      )))}

      {aba === 'diario' && (
        <>
          <Botao titulo="Registrar aula" icone="add" variante="secundario" aoPressionar={() => setAula(AULA_VAZIA())} />
          {aulas.length === 0 ? (
            <EstadoVazio icone="journal-outline" titulo="Diário vazio" mensagem="Registre o conteúdo de cada aula, materiais e observações." />
          ) : aulas.map((c) => (
            <Cartao key={c.id} aoPressionar={() => setAula({ ...c, link: c.link || '', descricao: c.descricao || '', dataAula: c.dataAula || hojeISO() })} aoSegurar={() => setExcluirAula(c)} acessivel={c.titulo}>
              <Text style={e.aulaData}>{formatarData(c.dataAula || c.createdAt)}</Text>
              <Text style={e.aulaTitulo}>{c.titulo}</Text>
              {c.descricao ? <Text style={e.aulaDescricao}>{c.descricao}</Text> : null}
              {c.link ? (
                <Pressable onPress={() => Linking.openURL(c.link).catch(() => mostrarToast('Não foi possível abrir o link.', 'erro'))} style={e.link} hitSlop={6}>
                  <Ionicons name="link-outline" size={16} color={Cores.azul} />
                  <Text style={e.linkTexto} numberOfLines={1}>{c.link}</Text>
                </Pressable>
              ) : null}
            </Cartao>
          ))}
        </>
      )}

      {aba === 'grupos' && <GruposTurma turmaId={turma.id} alunos={alunos} />}

      <FormularioAvaliacao
        visivel={Boolean(formAvaliacao)}
        aoFechar={() => setFormAvaliacao(null)}
        avaliacao={formAvaliacao?.id ? formAvaliacao : undefined}
        turmaId={turma.id}
      />

      <MenuAcoes
        visivel={Boolean(menuAvaliacao)}
        aoFechar={() => setMenuAvaliacao(null)}
        titulo={menuAvaliacao?.titulo}
        acoes={[
          { rotulo: 'Lançar notas', icone: 'create-outline', aoPressionar: () => router.navigate(`/professor/notas-avaliacao/${menuAvaliacao.id}`) },
          { rotulo: 'Questões', icone: 'list-outline', aoPressionar: () => router.navigate(`/professor/questoes-avaliacao/${menuAvaliacao.id}`) },
          { rotulo: 'Editar avaliação', icone: 'pencil-outline', aoPressionar: () => setFormAvaliacao(menuAvaliacao) },
          { rotulo: 'Excluir avaliação', icone: 'trash-outline', perigo: true, aoPressionar: () => setExcluirAvaliacao(menuAvaliacao) },
        ]}
      />

      <PopupConfirmacao
        visivel={Boolean(excluirAvaliacao)}
        titulo="Excluir avaliação?"
        mensagem={`"${excluirAvaliacao?.titulo}" e todas as notas lançadas nela serão apagadas.`}
        textoConfirmar="Excluir"
        perigo
        aoCancelar={() => setExcluirAvaliacao(null)}
        aoConfirmar={async () => {
          try { await removerAvaliacao(excluirAvaliacao.id); mostrarToast('Avaliação excluída.'); } catch (erro) { mostrarToast(erro.message, 'erro'); }
          setExcluirAvaliacao(null);
        }}
      />

      <ModalFormulario
        visivel={Boolean(aula)}
        aoFechar={() => setAula(null)}
        titulo={aula?.id ? 'Editar aula' : 'Registrar aula'}
        rodape={(
          <View style={{ gap: Espaco.xs }}>
            <Botao titulo="Salvar no diário" icone="checkmark" carregando={salvandoAula} aoPressionar={salvarAula} />
            {aula?.id ? <Botao titulo="Excluir aula" icone="trash-outline" variante="fantasma" cor={Cores.perigo} aoPressionar={() => { setExcluirAula(aula); setAula(null); }} /> : null}
          </View>
        )}
      >
        {aula ? (
          <>
            <SeletorData rotulo="Data da aula" valor={aula.dataAula} aoMudar={(v) => setAula((a) => ({ ...a, dataAula: v }))} />
            <Campo rotulo="Conteúdo da aula *" valor={aula.titulo} aoMudar={(v) => setAula((a) => ({ ...a, titulo: v }))} placeholder="Ex.: Introdução às frações" />
            <Campo rotulo="Atividades e observações" valor={aula.descricao} aoMudar={(v) => setAula((a) => ({ ...a, descricao: v }))} placeholder="O que foi feito, tarefas, ocorrências..." multiline />
            <Campo rotulo="Link de material" valor={aula.link} aoMudar={(v) => setAula((a) => ({ ...a, link: v }))} placeholder="https://..." tipoTeclado="url" autoCapitalize="none" />
          </>
        ) : null}
      </ModalFormulario>

      <PopupConfirmacao
        visivel={Boolean(excluirAula)}
        titulo="Excluir aula do diário?"
        mensagem={excluirAula?.titulo}
        textoConfirmar="Excluir"
        perigo
        aoCancelar={() => setExcluirAula(null)}
        aoConfirmar={async () => {
          try { await removerConteudo(excluirAula.id); mostrarToast('Aula excluída.'); } catch (erro) { mostrarToast(erro.message, 'erro'); }
          setExcluirAula(null);
        }}
      />

      <ModalFormulario
        visivel={Boolean(editarTurma)}
        aoFechar={() => setEditarTurma(null)}
        titulo="Editar turma"
        rodape={<Botao titulo="Salvar" icone="checkmark" desabilitado={!editarTurma?.nome?.trim()} aoPressionar={salvarTurma} />}
      >
        <Campo rotulo="Nome *" valor={editarTurma?.nome} aoMudar={(v) => setEditarTurma((t) => ({ ...t, nome: v }))} />
        <Campo rotulo="Série" valor={editarTurma?.serie} aoMudar={(v) => setEditarTurma((t) => ({ ...t, serie: v }))} />
        <Campo rotulo="Período" valor={editarTurma?.periodo} aoMudar={(v) => setEditarTurma((t) => ({ ...t, periodo: v }))} />
      </ModalFormulario>

      <PainelExportar
        visivel={exportando}
        aoFechar={() => setExportando(false)}
        titulo={`Turma ${turma.nome}`}
        subtitulo="Boletim, notas, chamada, avaliações, diário e alunos"
        gerarTabelas={() => montarTabelas(CONJUNTOS.filter((c) => c.valor !== 'professores' && c.valor !== 'turmas').map((c) => c.valor), dados, { turmaIds: [turma.id] })}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  atalhos: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Espaco.xs },
  atalho: { alignItems: 'center', gap: 6, flex: 1 },
  atalhoIcone: { width: 54, height: 54, borderRadius: Raio.lg, alignItems: 'center', justifyContent: 'center' },
  atalhoTexto: { fontSize: 13, fontWeight: '700', color: Cores.texto },
  media: { fontSize: 18, fontWeight: '800', marginRight: 4 },
  aulaData: { fontSize: 12, fontWeight: '800', color: Cores.laranja, textTransform: 'uppercase' },
  aulaTitulo: { fontSize: 16, fontWeight: '700', color: Cores.texto, marginTop: 4 },
  aulaDescricao: { fontSize: 14, color: Cores.textoClaro, marginTop: 4, lineHeight: 20 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: Espaco.sm },
  linkTexto: { flex: 1, fontSize: 13, color: Cores.azul, fontWeight: '600' },
});
