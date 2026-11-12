import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Cores, Espaco, Raio, comAlfa } from '../../estilos/tema';
import { useDados, useTurmasDoUsuario } from '../../contextos/ContextoDados';
import {
  formatarDataCurta, formatarMesAno, descreverPrazo, diasAte,
} from '../../util/datas';
import { TRIMESTRES } from '../../util/desempenho';
import { montarTabelas } from '../../util/tabelasExportacao';
import Tela from '../../componentes/Tela';
import Cartao, { Secao } from '../../componentes/Cartao';
import Abas from '../../componentes/Abas';
import EstadoVazio from '../../componentes/EstadoVazio';
import { SeletorOpcao } from '../../componentes/Seletores';
import FormularioAvaliacao from '../../componentes/FormularioAvaliacao';
import PainelExportar from '../../componentes/PainelExportar';
import { idsIguais } from '../../util/ids';

// Agenda de avaliações das turmas do professor, separada em próximas e realizadas.
export default function TelaAgenda() {
  const router = useRouter();
  const dados = useDados();
  const { avaliacoes, alunos, resultados, buscarTipoPorId } = dados;
  const turmas = useTurmasDoUsuario();
  const [aba, setAba] = useState('proximas');
  const [trimestre, setTrimestre] = useState('todos');
  const [turmaFiltro, setTurmaFiltro] = useState('todas');
  const [nova, setNova] = useState(false);
  const [exportando, setExportando] = useState(false);

  const { proximas, realizadas } = useMemo(() => {
    const lista = avaliacoes.filter((a) => turmas.some((t) => idsIguais(t.id, a.turmaId))
      && (trimestre === 'todos' || Number(a.trimestre) === Number(trimestre))
      && (turmaFiltro === 'todas' || idsIguais(a.turmaId, turmaFiltro)));
    const ordenada = [...lista].sort((a, b) => String(a.data).localeCompare(String(b.data)));
    return {
      proximas: ordenada.filter((a) => (diasAte(a.data) ?? 1) >= 0),
      realizadas: ordenada.filter((a) => (diasAte(a.data) ?? 1) < 0).reverse(),
    };
  }, [avaliacoes, turmas, trimestre, turmaFiltro]);

  const lista = aba === 'proximas' ? proximas : realizadas;
  const turmaDe = (id) => turmas.find((t) => idsIguais(t.id, id));

  // Agrupa por mês para dar ritmo visual à lista.
  const grupos = useMemo(() => {
    const mapa = new Map();
    for (const a of lista) {
      const chave = formatarMesAno(a.data);
      mapa.set(chave, [...(mapa.get(chave) || []), a]);
    }
    return [...mapa.entries()];
  }, [lista]);

  return (
    <Tela
      titulo="Agenda"
      subtitulo="Avaliações das suas turmas"
      acoes={[
        { icone: 'share-outline', rotulo: 'Exportar agenda', aoPressionar: () => setExportando(true) },
        { icone: 'add', rotulo: 'Nova avaliação', aoPressionar: () => setNova(true) },
      ]}
    >
      <Abas
        abas={[
          { valor: 'proximas', rotulo: 'Próximas', contagem: proximas.length },
          { valor: 'realizadas', rotulo: 'Realizadas', contagem: realizadas.length },
        ]}
        valor={aba}
        aoMudar={setAba}
      />
      <SeletorOpcao
        opcoes={[{ valor: 'todos', rotulo: 'Ano todo' }, ...TRIMESTRES.map((t) => ({ valor: t, rotulo: `${t}º tri` }))]}
        valor={trimestre}
        aoSelecionar={setTrimestre}
        rolavel
      />
      {turmas.length > 1 ? (
        <SeletorOpcao
          opcoes={[{ valor: 'todas', rotulo: 'Todas as turmas' }, ...turmas.map((t) => ({ valor: t.id, rotulo: t.nome }))]}
          valor={turmaFiltro}
          aoSelecionar={setTurmaFiltro}
          rolavel
        />
      ) : null}

      {lista.length === 0 ? (
        <EstadoVazio
          icone="calendar-outline"
          titulo={aba === 'proximas' ? 'Nenhuma avaliação marcada' : 'Nenhuma avaliação realizada'}
          mensagem={aba === 'proximas' ? 'Planeje a próxima avaliação e ela aparece aqui.' : 'Ajuste os filtros para ver outros períodos.'}
          acao={aba === 'proximas' ? { titulo: 'Nova avaliação', icone: 'add', aoPressionar: () => setNova(true) } : null}
        />
      ) : grupos.map(([mes, itens]) => (
        <View key={mes} style={{ gap: Espaco.sm }}>
          <Secao titulo={mes} />
          {itens.map((a) => {
            const tipo = buscarTipoPorId(a.tipo);
            const total = alunos.filter((al) => idsIguais(al.turmaId, a.turmaId)).length;
            const lancadas = resultados.filter((r) => idsIguais(r.avaliacaoId, a.id)).length;
            const cor = tipo?.cor || Cores.azul;
            return (
              <Cartao key={a.id} style={e.item} aoPressionar={() => router.navigate(`/professor/notas-avaliacao/${a.id}`)} acessivel={a.titulo}>
                <View style={[e.dia, { backgroundColor: comAlfa(cor, 0.12) }]}>
                  <Text style={[e.diaNumero, { color: cor }]}>{a.data ? Number(String(a.data).slice(8, 10)) : '—'}</Text>
                  <Text style={[e.diaSemana, { color: cor }]}>{formatarDataCurta(a.data).slice(0, 3)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={e.titulo} numberOfLines={1}>{a.titulo}</Text>
                  <Text style={e.info} numberOfLines={1}>
                    {[turmaDe(a.turmaId)?.nome, tipo?.nome, `${a.trimestre}º tri`, Number(a.peso) !== 1 ? `peso ${String(a.peso).replace('.', ',')}` : null].filter(Boolean).join(' · ')}
                  </Text>
                  <Text style={[e.status, { color: aba === 'proximas' ? Cores.azul : lancadas >= total ? Cores.sucesso : Cores.alerta }]}>
                    {aba === 'proximas' ? descreverPrazo(a.data) : `${lancadas}/${total} notas lançadas`}
                  </Text>
                </View>
              </Cartao>
            );
          })}
        </View>
      ))}

      <FormularioAvaliacao visivel={nova} aoFechar={() => setNova(false)} turmaId={turmaFiltro !== 'todas' ? turmaFiltro : undefined} />
      <PainelExportar
        visivel={exportando}
        aoFechar={() => setExportando(false)}
        titulo="Agenda de avaliações"
        gerarTabelas={() => montarTabelas(['avaliacoes'], dados, { turmaIds: turmaFiltro === 'todas' ? turmas.map((t) => t.id) : [turmaFiltro] })}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md, paddingVertical: Espaco.md },
  dia: { width: 54, height: 58, borderRadius: Raio.md, alignItems: 'center', justifyContent: 'center' },
  diaNumero: { fontSize: 22, fontWeight: '900' },
  diaSemana: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  titulo: { fontSize: 16, fontWeight: '700', color: Cores.texto },
  info: { fontSize: 13, color: Cores.textoClaro, marginTop: 2 },
  status: { fontSize: 12, fontWeight: '800', marginTop: 4 },
});
