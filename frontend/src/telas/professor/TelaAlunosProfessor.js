import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Cores, sombra } from '../../estilos/tema';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import Campo from '../../componentes/Campo';
import { iniciaisDe } from '../../componentes/Avatar';

/**
 * Página de Alunos do Professor.
 * Lista todos os alunos das turmas das instituições do professor,
 * agrupados por turma, com campo de busca.
 */
export default function TelaAlunosProfessor() {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const { instituicoes, turmas, alunos, buscarInstituicaoPorId } = useDados();
  const [busca, setBusca] = useState('');

  const idsInstituicoes = usuario?.instituicoes || [];

  const grupos = useMemo(() => {
    const minhasTurmas = turmas.filter(t => idsInstituicoes.includes(t.instituicaoId));
    return minhasTurmas
      .map(t => {
        const inst = buscarInstituicaoPorId(t.instituicaoId);
        let lista = alunos.filter(a => a.turmaId === t.id);
        if (busca.trim()) {
          const q = busca.trim().toLowerCase();
          lista = lista.filter(a => a.nome.toLowerCase().includes(q) || String(a.matricula).includes(q));
        }
        return { turma: t, instituicao: inst, alunos: lista };
      })
      .filter(g => g.alunos.length > 0);
  }, [turmas, alunos, busca, idsInstituicoes, buscarInstituicaoPorId]);

  const total = grupos.reduce((s, g) => s + g.alunos.length, 0);

  return (
    <LayoutApp titulo="Meus Alunos" subtitulo={`${total} aluno(s) nas suas turmas.`}>
      <Campo rotulo="" valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por nome ou matrícula" />

      {grupos.length === 0 ? (
        <View style={e.vazio}>
          <Ionicons name="people-outline" size={44} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Nenhum aluno encontrado.</Text>
        </View>
      ) : (
        grupos.map((g, gi) => (
          <View key={g.turma.id} style={{ marginBottom: 22 }}>
            <View style={e.cabecalhoGrupo}>
              <View style={[e.pontoTurma, { backgroundColor: g.instituicao?.cor || Cores.azul }]} />
              <Text style={e.grupoTitulo}>{g.turma.nome}</Text>
              <Text style={e.grupoSub}>{g.instituicao?.nome} · {g.alunos.length}</Text>
            </View>
            <View style={{ gap: 10 }}>
              {g.alunos.map((al, i) => (
                <EntradaAnimada key={al.id} indice={gi + i}>
                  <LinhaLista
                    iniciais={iniciaisDe(al.nome)}
                    corAvatar={Cores.verde}
                    titulo={al.nome}
                    subtitulo={`Matrícula: ${al.matricula} · ${g.turma.serie}`}
                    aoPressionar={() => router.navigate(`/professor/perfil-aluno/${al.id}`)}
                  />
                </EntradaAnimada>
              ))}
            </View>
          </View>
        ))
      )}
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  cabecalhoGrupo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 4 },
  pontoTurma: { width: 12, height: 12, borderRadius: 6 },
  grupoTitulo: { fontSize: 16, fontWeight: '800', color: Cores.primaria },
  grupoSub: { fontSize: 12, color: Cores.textoClaro, marginLeft: 'auto' },
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 50 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14 },
});
