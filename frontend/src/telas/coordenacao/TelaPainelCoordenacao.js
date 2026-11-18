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
import BannerPainel from '../../componentes/BannerPainel';
import Atalhos from '../../componentes/Atalhos';
import { idsIguais } from '../../util/ids';
import { FUNCOES } from '../../util/funcoes';

/**
 * Visão da escola: atalhos para todas as funções da coordenação, números gerais,
 * alertas que pedem ação e desempenho de cada turma. A administração usa a mesma tela
 * (com os dados de todas as escolas).
 */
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

  const admin = usuario?.papel === 'admin';
  const ir = (funcao, extra) => ({ ...funcao, ...extra, aoPressionar: () => router.navigate(funcao.rota) });

  return (
    <Tela titulo="Painel" subtitulo={admin ? 'Coordenação · todas as escolas' : escola?.nome} logo>
      <BannerPainel
        papel="coordenacao"
        cor={cor}
        titulo={admin ? 'Área da coordenação' : `Olá, ${usuario?.nome?.split(' ')[0] || ''}!`}
        mensagem={alertas.length ? `${alertas.length} ponto(s) pedem sua atenção hoje.` : 'Tudo em dia na escola.'}
      />

      <GradeEstatisticas>
        <Estatistica icone="people-outline" valor={professores.length} rotulo="Professores" cor={Cores.primaria} />
        <Estatistica icone="school-outline" valor={alunos.length} rotulo="Alunos" cor={Cores.azul} />
        <Estatistica icone="easel-outline" valor={turmas.length} rotulo="Turmas" cor={Cores.laranja} />
      </GradeEstatisticas>

      <Secao titulo="Acesso rápido" />
      <Atalhos
        itens={[
          ir(FUNCOES.turmas, { contador: semProfessor.length || undefined, rotuloContador: 'sem professor' }),
          ir(FUNCOES.alunos, { contador: semTurma.length || undefined, rotuloContador: 'sem turma' }),
          ir(FUNCOES.professores),
          ir(FUNCOES.disciplinas),
          ir(FUNCOES.reguaEscola),
          ir(FUNCOES.exportar, { titulo: 'Exportar' }),
        ]}
      />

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
