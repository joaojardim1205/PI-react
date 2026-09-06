import React, { useState, useMemo } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import EstadoVazio from '../../componentes/EstadoVazio';
import Campo from '../../componentes/Campo';

/**
 * Lista global de todas as avaliações (atalho da barra lateral).
 */
export default function TelaListaAvaliacoes() {
  const router = useRouter();
  const { avaliacoes, buscarTurmaPorId, buscarInstituicaoPorId, buscarTipoPorId, recarregarDados } = useDados();
  const [busca, setBusca] = useState('');

  const lista = useMemo(() => {
    if (!busca.trim()) return avaliacoes;
    const q = busca.trim().toLowerCase();
    return avaliacoes.filter((a) => {
      const turma = buscarTurmaPorId(a.turmaId);
      return a.titulo.toLowerCase().includes(q) || (turma?.nome || '').toLowerCase().includes(q);
    });
  }, [avaliacoes, busca, buscarTurmaPorId]);

  return (
    <LayoutApp
      titulo="Avaliações"
      subtitulo="Todas as avaliações criadas. Toque para ver as notas dos alunos."
      acaoDireita={{ icone: 'options-outline', aoPressionar: () => router.navigate('/professor/tipos-avaliacao') }}
      aoAtualizar={recarregarDados}
    >
      <Campo valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por título ou turma" />

      {lista.length === 0 ? (
        <EstadoVazio
          icone="document-outline"
          titulo="Nenhuma avaliação encontrada"
          mensagem={busca ? 'Tente outro termo de busca.' : 'Crie uma avaliação dentro de uma turma.'}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {lista.map((a, i) => {
            const turma = buscarTurmaPorId(a.turmaId);
            const inst = turma && buscarInstituicaoPorId(turma.instituicaoId);
            const tipo = buscarTipoPorId(a.tipo);
            return (
              <EntradaAnimada key={a.id} indice={i}>
                <LinhaLista
                  iconeAvatar={tipo?.icone || 'document-text-outline'}
                  corAvatar={tipo?.cor || Cores.azul}
                  titulo={a.titulo}
                  subtitulo={`${tipo?.nome || 'Avaliação'} · ${inst?.nome || ''} · ${turma?.nome || ''} · ${a.data}`}
                  aoPressionar={() => router.navigate(`/professor/notas-avaliacao/${a.id}`)}
                />
              </EntradaAnimada>
            );
          })}
        </View>
      )}
    </LayoutApp>
  );
}
