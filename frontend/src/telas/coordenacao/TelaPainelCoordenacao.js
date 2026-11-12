import React, { useMemo } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Cores, corPorPapel } from '../../estilos/tema';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados, useTurmasDoUsuario } from '../../contextos/ContextoDados';
import {
  calcularBoletim, corDaNota, dadosDaTurma, formatarNota, resumoDoBoletim, FREQUENCIA_MINIMA, MEDIA_APROVACAO,
} from '../../util/desempenho';
import Tela from '../../componentes/Tela';
import { Secao } from '../../componentes/Cartao';
import Estatistica, { GradeEstatisticas } from '../../componentes/Estatistica';
import LinhaLista from '../../componentes/LinhaLista';
import EstadoVazio from '../../componentes/EstadoVazio';
import { idsIguais } from '../../util/ids';

// Visão da escola: números gerais, alertas que pedem ação e desempenho de cada turma.
export default function TelaPainelCoordenacao() {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const {
    professores, alunos, avaliacoes, resultados, frequencias, instituicoes,
  } = useDados();
  const turmas = useTurmasDoUsuario();
  const cor = corPorPapel(usuario?.papel);
  const escola = instituicoes.find((i) => idsIguais(i.id, usuario?.instituicaoId));

  const porTurma = useMemo(() => turmas.map((turma) => {
    const linhas = calcularBoletim(dadosDaTurma(turma.id, { alunos, avaliacoes, resultados, frequencias }));
    return {
      turma,
      linhas,
      ...resumoDoBoletim(linhas),
      professor: professores.find((p) => idsIguais(p.id, turma.professorId)),
    };
  }), [turmas, alunos, avaliacoes, resultados, frequencias, professores]);

  const todas = porTurma.flatMap((t) => t.linhas.map((l) => ({ ...l, turma: t.turma })));
  const freqBaixa = todas.filter((l) => l.percentual !== null && l.percentual < FREQUENCIA_MINIMA);
  const abaixoMedia = todas.filter((l) => l.media !== null && l.media < MEDIA_APROVACAO);
  const semProfessor = porTurma.filter((t) => !t.professor);
  const semTurma = alunos.filter((a) => !a.turmaId);

  const alertas = [
    semProfessor.length && { icone: 'person-remove-outline', cor: Cores.alerta, titulo: `${semProfessor.length} turma(s) sem professor`, subtitulo: semProfessor.map((t) => t.turma.nome).join(', '), rota: '/coordenacao/turmas' },
    semTurma.length && { icone: 'school-outline', cor: Cores.alerta, titulo: `${semTurma.length} aluno(s) sem turma`, subtitulo: semTurma.slice(0, 3).map((a) => a.nome).join(', '), rota: '/coordenacao/alunos' },
    freqBaixa.length && { icone: 'alert-circle-outline', cor: Cores.perigo, titulo: `${freqBaixa.length} aluno(s) com frequência abaixo de ${FREQUENCIA_MINIMA}%`, subtitulo: freqBaixa.slice(0, 3).map((l) => `${l.aluno.nome} (${l.percentual}%)`).join(', '), rota: `/coordenacao/boletim/${freqBaixa[0].turma.id}` },
    abaixoMedia.length && { icone: 'trending-down-outline', cor: Cores.perigo, titulo: `${abaixoMedia.length} aluno(s) abaixo da média`, subtitulo: abaixoMedia.slice(0, 3).map((l) => `${l.aluno.nome} (${formatarNota(l.media)})`).join(', '), rota: `/coordenacao/boletim/${abaixoMedia[0].turma.id}` },
  ].filter(Boolean);

  return (
    <Tela titulo="Painel" subtitulo={usuario?.papel === 'admin' ? 'Gestão escolar da rede' : escola?.nome}>
      <GradeEstatisticas>
        <Estatistica icone="people-outline" valor={professores.length} rotulo="Professores" cor={cor} />
        <Estatistica icone="school-outline" valor={alunos.length} rotulo="Alunos" cor={Cores.azul} />
        <Estatistica icone="easel-outline" valor={turmas.length} rotulo="Turmas" cor={Cores.laranja} />
      </GradeEstatisticas>

      <Secao titulo="Precisa de atenção" />
      {alertas.length === 0 ? (
        <EstadoVazio icone="checkmark-done-outline" titulo="Tudo em dia" mensagem="Nenhuma pendência de turma, matrícula, nota ou frequência." />
      ) : alertas.map((a) => (
        <LinhaLista key={a.titulo} {...a} aoPressionar={() => router.navigate(a.rota)} />
      ))}

      <Secao titulo="Turmas" acao="Gerenciar" aoPressionarAcao={() => router.navigate('/coordenacao/turmas')} />
      {porTurma.length === 0 ? (
        <EstadoVazio icone="easel-outline" titulo="Nenhuma turma" mensagem="Cadastre turmas na aba Turmas." />
      ) : porTurma.map(({ turma, linhas, media, frequencia, professor }) => (
        <LinhaLista
          key={turma.id}
          titulo={turma.nome}
          subtitulo={`${professor?.nome || 'Sem professor'} · ${linhas.length} aluno(s)`}
          detalhe={frequencia === null ? 'Sem chamada registrada' : `Frequência média ${frequencia}%`}
          cor={corDaNota(media, Cores)}
          direita={<Text style={[e.media, { color: corDaNota(media, Cores) }]}>{formatarNota(media)}</Text>}
          aoPressionar={() => router.navigate(`/coordenacao/boletim/${turma.id}`)}
        />
      ))}
    </Tela>
  );
}

const e = StyleSheet.create({
  media: { fontSize: 18, fontWeight: '800', marginRight: 4 },
});
