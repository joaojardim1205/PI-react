import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Cores } from '../../estilos/tema';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import { ResultadoAvaliacao } from '../../modelos/Avaliacao';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import EstadoVazio from '../../componentes/EstadoVazio';
import MencaoBadge from '../../componentes/MencaoBadge';
import Campo from '../../componentes/Campo';
import { iniciaisDe } from '../../componentes/Avatar';

/**
 * Histórico de avaliações corrigidas com observação registrada.
 */
export default function TelaHistorico() {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const { resultados, buscarAvaliacaoPorId, buscarAlunoPorId, buscarMencaoPorCodigo, recarregarDados } = useDados();
  const [busca, setBusca] = useState('');

  const meusResultados = useMemo(
    () => resultados.filter((r) => buscarAvaliacaoPorId(r.avaliacaoId)?.professorId === usuario?.id),
    [resultados, buscarAvaliacaoPorId, usuario]
  );

  const lista = useMemo(() => {
    if (!busca.trim()) return meusResultados;
    const q = busca.trim().toLowerCase();
    return meusResultados.filter((r) => {
      const aluno = buscarAlunoPorId(r.alunoId);
      const avaliacao = buscarAvaliacaoPorId(r.avaliacaoId);
      return (aluno?.nome || '').toLowerCase().includes(q) || (avaliacao?.titulo || '').toLowerCase().includes(q);
    });
  }, [meusResultados, busca, buscarAlunoPorId, buscarAvaliacaoPorId]);

  return (
    <LayoutApp titulo="Histórico" subtitulo="Últimas avaliações corrigidas com observação." aoAtualizar={recarregarDados}>
      <Campo valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por aluno ou avaliação" />

      {lista.length === 0 ? (
        <EstadoVazio
          icone="time-outline"
          titulo="Nenhum resultado encontrado"
          mensagem={busca ? 'Tente outro termo de busca.' : 'Os resultados corrigidos aparecem aqui.'}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {lista.map((r, i) => {
            const aluno = buscarAlunoPorId(r.alunoId);
            const avaliacao = buscarAvaliacaoPorId(r.avaliacaoId);
            const resultado = new ResultadoAvaliacao(r);
            const nota = resultado.obterNota10();
            const cod = resultado.obterMencao();
            const def = buscarMencaoPorCodigo(cod);
            return (
              <EntradaAnimada key={r.id} indice={i}>
                <LinhaLista
                  iniciais={iniciaisDe(aluno?.nome || '')}
                  corAvatar={Cores.primaria}
                  titulo={aluno?.nome}
                  subtitulo={`${avaliacao?.titulo} · ${avaliacao?.data}`}
                  aoPressionar={() => router.navigate(`/professor/resultado-aluno/${r.avaliacaoId}/${r.alunoId}`)}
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
  direita: { flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 4 },
  pilula: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pilulaTexto: { color: Cores.branco, fontWeight: '800', fontSize: 13 },
});
