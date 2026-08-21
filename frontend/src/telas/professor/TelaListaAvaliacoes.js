import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';

/**
 * Lista global de todas as avaliações (atalho da barra lateral).
 */
export default function TelaListaAvaliacoes() {
  const router = useRouter();
  const { avaliacoes, buscarTurmaPorId, buscarInstituicaoPorId, buscarTipoPorId } = useDados();

  return (
    <LayoutApp
      titulo="Avaliações"
      subtitulo="Todas as avaliações criadas. Toque para ver as notas dos alunos."
      acaoDireita={{ icone: 'options-outline', aoPressionar: () => router.navigate('/professor/tipos-avaliacao') }}
    >
      {avaliacoes.length === 0 ? (
        <View style={e.vazio}>
          <Ionicons name="document-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Nenhuma avaliação cadastrada.</Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {avaliacoes.map((a, i) => {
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

const e = StyleSheet.create({
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14 },
});
