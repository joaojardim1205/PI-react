import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { ResultadoAvaliacao } from '../../modelos/Avaliacao';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import MencaoBadge from '../../componentes/MencaoBadge';
import { iniciaisDe } from '../../componentes/Avatar';

/**
 * Histórico de avaliações corrigidas com observação registrada.
 */
export default function TelaHistorico() {
  const router = useRouter();
  const { resultados, buscarAvaliacaoPorId, buscarAlunoPorId, buscarMencaoPorCodigo } = useDados();

  return (
    <LayoutApp titulo="Histórico" subtitulo="Últimas avaliações corrigidas com observação.">
      {resultados.length === 0 ? (
        <View style={e.vazio}>
          <Ionicons name="time-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Nenhum resultado registrado.</Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {resultados.map((r, i) => {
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
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14 },
  direita: { flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 4 },
  pilula: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pilulaTexto: { color: Cores.branco, fontWeight: '800', fontSize: 13 },
});
