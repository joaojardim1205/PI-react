import React, { useMemo, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Cores } from '../../estilos/tema';
import { useDados, useTurmasDoUsuario } from '../../contextos/ContextoDados';
import {
  calcularBoletim, corDaNota, dadosDaTurma, formatarNota,
} from '../../util/desempenho';
import Tela from '../../componentes/Tela';
import LinhaLista from '../../componentes/LinhaLista';
import EstadoVazio from '../../componentes/EstadoVazio';
import { Busca } from '../../componentes/Campo';
import { SeletorOpcao } from '../../componentes/Seletores';
import { idsIguais } from '../../util/ids';

// Todos os alunos das turmas do professor, com média do ano e frequência.
export default function TelaAlunosProfessor() {
  const router = useRouter();
  const { alunos, avaliacoes, resultados, frequencias } = useDados();
  const turmas = useTurmasDoUsuario();
  const [busca, setBusca] = useState('');
  const [turmaFiltro, setTurmaFiltro] = useState('todas');

  const linhas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return turmas
      .filter((t) => turmaFiltro === 'todas' || idsIguais(t.id, turmaFiltro))
      .flatMap((turma) => calcularBoletim(dadosDaTurma(turma.id, { alunos, avaliacoes, resultados, frequencias }))
        .map((linha) => ({ ...linha, turma })))
      .filter(({ aluno }) => !termo || aluno.nome.toLowerCase().includes(termo) || String(aluno.matricula).includes(termo))
      .sort((a, b) => a.aluno.nome.localeCompare(b.aluno.nome));
  }, [turmas, turmaFiltro, alunos, avaliacoes, resultados, frequencias, busca]);

  return (
    <Tela titulo="Alunos" subtitulo={`${linhas.length} aluno(s) nas suas turmas`}>
      <Busca valor={busca} aoMudar={setBusca} placeholder="Nome ou matrícula" />
      {turmas.length > 1 ? (
        <SeletorOpcao
          opcoes={[{ valor: 'todas', rotulo: 'Todas' }, ...turmas.map((t) => ({ valor: t.id, rotulo: t.nome }))]}
          valor={turmaFiltro}
          aoSelecionar={setTurmaFiltro}
          rolavel
        />
      ) : null}
      {linhas.length === 0 ? (
        <EstadoVazio icone="people-outline" titulo={busca ? 'Nenhum aluno encontrado' : 'Nenhum aluno'} mensagem={busca ? 'Tente outro nome ou matrícula.' : 'Suas turmas ainda não têm alunos matriculados.'} />
      ) : linhas.map(({ aluno, turma, media, percentual }) => (
        <LinhaLista
          key={aluno.id}
          titulo={aluno.nome}
          subtitulo={`${turma.nome} · Matrícula ${aluno.matricula}`}
          detalhe={percentual === null ? 'Sem chamada registrada' : `${percentual}% de presença`}
          cor={corDaNota(media, Cores)}
          direita={<Text style={[e.media, { color: corDaNota(media, Cores) }]}>{formatarNota(media)}</Text>}
          aoPressionar={() => router.navigate(`/professor/perfil-aluno/${aluno.id}`)}
        />
      ))}
    </Tela>
  );
}

const e = StyleSheet.create({
  media: { fontSize: 18, fontWeight: '800', marginRight: 4 },
});
