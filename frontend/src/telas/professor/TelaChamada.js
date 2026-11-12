import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores, Espaco, Raio, comAlfa } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useToast } from '../../contextos/ContextoToast';
import { hojeISO, formatarData } from '../../util/datas';
import { resumoFrequencia } from '../../util/desempenho';
import { montarTabelas } from '../../util/tabelasExportacao';
import Tela from '../../componentes/Tela';
import Cartao from '../../componentes/Cartao';
import Avatar from '../../componentes/Avatar';
import Botao from '../../componentes/Botao';
import Campo from '../../componentes/Campo';
import EstadoVazio from '../../componentes/EstadoVazio';
import ModalFormulario from '../../componentes/ModalFormulario';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';
import { SeletorData } from '../../componentes/Seletores';
import PainelExportar from '../../componentes/PainelExportar';
import { idsIguais } from '../../util/ids';

/**
 * Chamada do dia: todos começam presentes; um toque marca falta.
 * Segurar o aluno abre a justificativa (atestado, atraso...).
 */
export default function TelaChamada() {
  const router = useRouter();
  const { turmaId } = useLocalSearchParams();
  const { mostrarToast } = useToast();
  const dados = useDados();
  const {
    buscarTurmaPorId, buscarAlunosPorTurma, buscarFrequenciasPorTurma, salvarChamada,
  } = dados;

  const turma = buscarTurmaPorId(turmaId);
  const alunos = useMemo(() => [...buscarAlunosPorTurma(turmaId)].sort((a, b) => a.nome.localeCompare(b.nome)), [buscarAlunosPorTurma, turmaId]);
  const frequencias = buscarFrequenciasPorTurma(turmaId);

  const [data, setData] = useState(hojeISO());
  const [registros, setRegistros] = useState({}); // alunoId → { presente, justificativa }
  const [alterado, setAlterado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [justificando, setJustificando] = useState(null);
  const [sairSemSalvar, setSairSemSalvar] = useState(false);
  const [exportando, setExportando] = useState(false);

  const doDia = useMemo(() => frequencias.filter((f) => f.data === data), [frequencias, data]);
  const jaRegistrada = doDia.length > 0;

  // Ao trocar de dia (ou quando chegam dados novos), carrega o que já foi salvo.
  useEffect(() => {
    const inicial = {};
    for (const aluno of alunos) {
      const salvo = doDia.find((f) => idsIguais(f.alunoId, aluno.id));
      inicial[aluno.id] = { presente: salvo ? salvo.presente : true, justificativa: salvo?.justificativa || '' };
    }
    setRegistros(inicial);
    setAlterado(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, doDia.length, alunos.length]);

  if (!turma) {
    return <Tela titulo="Chamada" podeVoltar><EstadoVazio icone="alert-circle-outline" titulo="Turma não encontrada" /></Tela>;
  }

  const alternar = (alunoId) => {
    setRegistros((r) => ({ ...r, [alunoId]: { ...r[alunoId], presente: !r[alunoId]?.presente } }));
    setAlterado(true);
  };

  const marcarTodos = (presente) => {
    setRegistros((r) => Object.fromEntries(Object.entries(r).map(([id, reg]) => [id, { ...reg, presente }])));
    setAlterado(true);
  };

  const faltas = Object.values(registros).filter((r) => !r.presente).length;

  const salvar = async () => {
    setSalvando(true);
    try {
      await salvarChamada(turma.id, data, alunos.map((a) => ({
        alunoId: a.id,
        presente: registros[a.id]?.presente ?? true,
        justificativa: registros[a.id]?.presente ? '' : registros[a.id]?.justificativa,
      })));
      setAlterado(false);
      mostrarToast(`Chamada de ${formatarData(data)} salva: ${alunos.length - faltas} presentes, ${faltas} falta(s).`);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível salvar a chamada.', 'erro');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Tela
      titulo="Chamada"
      subtitulo={turma.nome}
      podeVoltar
      aoVoltar={() => (alterado ? setSairSemSalvar(true) : router.back())}
      acoes={[{ icone: 'share-outline', rotulo: 'Exportar chamadas', aoPressionar: () => setExportando(true) }]}
      rodape={alunos.length ? (
        <Botao
          titulo={jaRegistrada && !alterado ? 'Chamada salva' : `Salvar chamada · ${faltas} falta(s)`}
          icone={jaRegistrada && !alterado ? 'checkmark-done' : 'save-outline'}
          variante={jaRegistrada && !alterado ? 'secundario' : 'primario'}
          carregando={salvando}
          aoPressionar={salvar}
        />
      ) : null}
    >
      <SeletorData valor={data} aoMudar={(v) => (alterado ? mostrarToast('Salve a chamada antes de trocar de dia.', 'erro') : setData(v))} navegacao />

      <View style={e.resumo}>
        <View style={[e.selo, { backgroundColor: comAlfa(jaRegistrada ? Cores.sucesso : Cores.alerta, 0.12) }]}>
          <Ionicons name={jaRegistrada ? 'checkmark-circle' : 'time-outline'} size={16} color={jaRegistrada ? Cores.sucesso : Cores.alerta} />
          <Text style={[e.seloTexto, { color: jaRegistrada ? Cores.sucesso : Cores.alerta }]}>
            {jaRegistrada ? 'Registrada' : 'Ainda não registrada'}
          </Text>
        </View>
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => marcarTodos(true)} hitSlop={8}><Text style={e.link}>Todos presentes</Text></Pressable>
      </View>

      {alunos.length === 0 ? (
        <EstadoVazio icone="people-outline" titulo="Turma sem alunos" mensagem="A coordenação precisa matricular os alunos antes da chamada." />
      ) : alunos.map((aluno, indice) => {
        const reg = registros[aluno.id] || { presente: true };
        const historico = resumoFrequencia(aluno.id, frequencias);
        return (
          <Cartao
            key={aluno.id}
            style={[e.linha, !reg.presente && e.linhaFalta]}
            aoPressionar={() => alternar(aluno.id)}
            aoSegurar={() => setJustificando(aluno)}
            acessivel={`${aluno.nome}: ${reg.presente ? 'presente' : 'falta'}. Toque para alternar.`}
          >
            <Text style={e.numero}>{indice + 1}</Text>
            <Avatar nome={aluno.nome} tamanho={40} cor={reg.presente ? Cores.primaria : Cores.perigo} />
            <View style={{ flex: 1 }}>
              <Text style={e.nome} numberOfLines={1}>{aluno.nome}</Text>
              <Text style={e.detalhe} numberOfLines={1}>
                {!reg.presente && reg.justificativa ? `Justificativa: ${reg.justificativa}` : historico.percentual !== null ? `${historico.percentual}% de presença · ${historico.faltas} falta(s)` : 'Primeira chamada'}
              </Text>
            </View>
            <View style={[e.estado, { backgroundColor: reg.presente ? Cores.sucesso : Cores.perigo }]}>
              <Text style={e.estadoTexto}>{reg.presente ? 'P' : 'F'}</Text>
            </View>
          </Cartao>
        );
      })}
      {alunos.length ? <Text style={e.dica}>Toque para alternar presença · segure para justificar a falta.</Text> : null}

      <ModalFormulario
        visivel={Boolean(justificando)}
        aoFechar={() => setJustificando(null)}
        titulo={justificando?.nome}
        rodape={(
          <Botao
            titulo="Marcar falta justificada"
            icone="document-attach-outline"
            aoPressionar={() => {
              setRegistros((r) => ({ ...r, [justificando.id]: { ...r[justificando.id], presente: false } }));
              setAlterado(true);
              setJustificando(null);
            }}
          />
        )}
      >
        <Campo
          rotulo="Justificativa"
          valor={justificando ? registros[justificando.id]?.justificativa : ''}
          aoMudar={(v) => { setRegistros((r) => ({ ...r, [justificando.id]: { ...r[justificando.id], justificativa: v } })); setAlterado(true); }}
          placeholder="Ex.: atestado médico, atraso do transporte"
          multiline
        />
      </ModalFormulario>

      <PopupConfirmacao
        visivel={sairSemSalvar}
        titulo="Sair sem salvar?"
        mensagem="A chamada deste dia ainda não foi salva."
        textoConfirmar="Sair"
        textoCancelar="Continuar"
        perigo
        aoCancelar={() => setSairSemSalvar(false)}
        aoConfirmar={() => { setSairSemSalvar(false); router.back(); }}
      />

      <PainelExportar
        visivel={exportando}
        aoFechar={() => setExportando(false)}
        titulo={`Chamada ${turma.nome}`}
        gerarTabelas={() => montarTabelas(['frequencia'], dados, { turmaIds: [turma.id] })}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  resumo: { flexDirection: 'row', alignItems: 'center' },
  selo: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: Raio.total },
  seloTexto: { fontSize: 13, fontWeight: '800' },
  link: { fontSize: 14, fontWeight: '800', color: Cores.primaria },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md, paddingVertical: Espaco.md },
  linhaFalta: { backgroundColor: comAlfa(Cores.perigo, 0.06) },
  numero: { width: 20, fontSize: 13, fontWeight: '700', color: Cores.textoFraco, textAlign: 'right' },
  nome: { fontSize: 16, fontWeight: '700', color: Cores.texto },
  detalhe: { fontSize: 12, color: Cores.textoClaro, marginTop: 2 },
  estado: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  estadoTexto: { color: Cores.branco, fontWeight: '900', fontSize: 16 },
  dica: { fontSize: 12, color: Cores.textoFraco, textAlign: 'center' },
});
