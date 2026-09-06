import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Cores } from '../../estilos/tema';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import EstadoVazio from '../../componentes/EstadoVazio';
import Campo from '../../componentes/Campo';
import { iniciaisDe } from '../../componentes/Avatar';

const CORES_DISC = [Cores.azul, Cores.verde, Cores.laranja, Cores.roxo, Cores.coral, Cores.amarelo];

/**
 * Página para ver outros professores cadastrados no sistema.
 */
export default function TelaOutrosProfessores() {
  const { usuario } = useAutenticacao();
  const { professores, instituicoes, turmas, recarregarDados } = useDados();
  const [busca, setBusca] = useState('');

  const lista = useMemo(() => {
    let l = professores.filter(p => p.id !== usuario?.id);
    if (busca.trim()) {
      const q = busca.trim().toLowerCase();
      l = l.filter(p => p.nome.toLowerCase().includes(q) || (p.disciplina || '').toLowerCase().includes(q));
    }
    return l;
  }, [professores, usuario, busca]);

  const nomesInstituicoes = (ids = []) =>
    ids.map(id => instituicoes.find(i => i.id === id)?.nome).filter(Boolean).join(', ') || 'Sem instituição';

  const nomesTurmas = (professorId) => {
    const nomes = turmas.filter(t => t.professorId === professorId).map(t => t.nome);
    return nomes.length ? `Turmas: ${nomes.join(', ')}` : 'Sem turmas atribuídas';
  };

  return (
    <LayoutApp titulo="Professores" subtitulo={`${lista.length} colega(s) cadastrado(s) no sistema.`} aoAtualizar={recarregarDados}>
      <Campo rotulo="" valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por nome ou disciplina" />

      {lista.length === 0 ? (
        <EstadoVazio icone="person-circle-outline" titulo="Nenhum outro professor encontrado" />
      ) : (
        <View style={{ gap: 10 }}>
          {lista.map((p, i) => (
            <EntradaAnimada key={p.id} indice={i}>
              <LinhaLista
                iniciais={iniciaisDe(p.nome)}
                corAvatar={CORES_DISC[i % CORES_DISC.length]}
                titulo={p.nome}
                subtitulo={`${p.disciplina || 'Docente'} · ${nomesInstituicoes(p.instituicoes)}\n${nomesTurmas(p.id)}`}
                mostrarSeta={false}
                direita={
                  p.disciplina ? (
                    <View style={[e.tag, { backgroundColor: CORES_DISC[i % CORES_DISC.length] + '22' }]}>
                      <Text style={[e.tagTexto, { color: CORES_DISC[i % CORES_DISC.length] }]}>{p.disciplina}</Text>
                    </View>
                  ) : null
                }
              />
            </EntradaAnimada>
          ))}
        </View>
      )}
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, marginRight: 4 },
  tagTexto: { fontSize: 11, fontWeight: '800' },
});
