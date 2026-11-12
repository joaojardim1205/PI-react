import { formatarData } from './datas';
import {
  calcularBoletim, dadosDaTurma, formatarNota, mencaoDoResultado, notaDoResultado, TRIMESTRES,
} from './desempenho';
import { idsIguais } from './ids';

// Monta as tabelas exportáveis a partir dos dados do ContextoDados.
// `turmaIds` restringe tudo às turmas informadas (ex.: só as do professor, ou uma turma).

export const CONJUNTOS = [
  { valor: 'boletim', rotulo: 'Boletim', icone: 'school-outline', descricao: 'Médias por trimestre e frequência' },
  { valor: 'notas', rotulo: 'Notas', icone: 'create-outline', descricao: 'Todas as notas e menções lançadas' },
  { valor: 'frequencia', rotulo: 'Chamada', icone: 'checkmark-done-outline', descricao: 'Presenças e faltas por dia' },
  { valor: 'avaliacoes', rotulo: 'Avaliações', icone: 'calendar-outline', descricao: 'Agenda com datas, pesos e tipos' },
  { valor: 'diario', rotulo: 'Diário de classe', icone: 'journal-outline', descricao: 'Aulas registradas' },
  { valor: 'alunos', rotulo: 'Alunos', icone: 'people-outline', descricao: 'Cadastro e responsáveis' },
  { valor: 'turmas', rotulo: 'Turmas', icone: 'easel-outline', descricao: 'Turmas, professores e disciplinas' },
  { valor: 'professores', rotulo: 'Professores', icone: 'person-outline', descricao: 'Equipe docente' },
];

export function montarTabelas(conjuntos, dados, { turmaIds = null } = {}) {
  const naTurma = (turmaId) => !turmaIds || turmaIds.some((id) => idsIguais(id, turmaId));
  const turmas = dados.turmas.filter((t) => t.ativa !== false && naTurma(t.id));
  const nomeTurma = (id) => dados.turmas.find((t) => idsIguais(t.id, id))?.nome || '—';
  const alunos = dados.alunos.filter((a) => naTurma(a.turmaId));
  const aluno = (id) => dados.alunos.find((a) => idsIguais(a.id, id));
  const avaliacoes = dados.avaliacoes.filter((a) => naTurma(a.turmaId));
  const avaliacao = (id) => dados.avaliacoes.find((a) => idsIguais(a.id, id));
  const nomeTipo = (id) => dados.tiposAvaliacao.find((t) => idsIguais(t.id, id))?.nome || '—';
  const nomeProfessor = (id) => dados.professores.find((p) => idsIguais(p.id, id))?.nome || '—';
  const nomeDisciplina = (id) => dados.disciplinas.find((d) => idsIguais(d.id, id))?.nome || '—';

  const construtores = {
    alunos: () => [{
      titulo: 'Alunos',
      colunas: [
        { titulo: 'Nome', valor: (a) => a.nome },
        { titulo: 'Matrícula', valor: (a) => a.matricula },
        { titulo: 'Turma', valor: (a) => nomeTurma(a.turmaId) },
        { titulo: 'E-mail', valor: (a) => a.email },
        { titulo: 'Nascimento', valor: (a) => (a.dataNascimento ? formatarData(a.dataNascimento) : '') },
        { titulo: 'Responsável', valor: (a) => a.responsavelNome },
        { titulo: 'Contato', valor: (a) => a.responsavelContato },
      ],
      linhas: alunos,
    }],

    turmas: () => [{
      titulo: 'Turmas',
      colunas: [
        { titulo: 'Turma', valor: (t) => t.nome },
        { titulo: 'Série', valor: (t) => t.serie },
        { titulo: 'Ano letivo', valor: (t) => t.anoLetivo },
        { titulo: 'Período', valor: (t) => t.periodo },
        { titulo: 'Disciplina', valor: (t) => nomeDisciplina(t.disciplinaId) },
        { titulo: 'Professor', valor: (t) => nomeProfessor(t.professorId) },
        { titulo: 'Alunos', valor: (t) => dados.alunos.filter((a) => idsIguais(a.turmaId, t.id)).length },
      ],
      linhas: turmas,
    }],

    professores: () => [{
      titulo: 'Professores',
      colunas: [
        { titulo: 'Nome', valor: (p) => p.nome },
        { titulo: 'E-mail', valor: (p) => p.email },
        { titulo: 'Disciplina', valor: (p) => p.disciplina },
        { titulo: 'Turmas', valor: (p) => dados.turmas.filter((t) => t.ativa && idsIguais(t.professorId, p.id)).map((t) => t.nome).join(', ') },
      ],
      linhas: turmaIds
        ? dados.professores.filter((p) => turmas.some((t) => idsIguais(t.professorId, p.id)))
        : dados.professores,
    }],

    avaliacoes: () => [{
      titulo: 'Avaliações',
      colunas: [
        { titulo: 'Data', valor: (a) => formatarData(a.data) },
        { titulo: 'Avaliação', valor: (a) => a.titulo },
        { titulo: 'Turma', valor: (a) => nomeTurma(a.turmaId) },
        { titulo: 'Tipo', valor: (a) => nomeTipo(a.tipo) },
        { titulo: 'Trimestre', valor: (a) => a.trimestre },
        { titulo: 'Peso', valor: (a) => formatarNota(a.peso) },
        { titulo: 'Questões', valor: (a) => a.questoes.length },
        { titulo: 'Notas lançadas', valor: (a) => dados.resultados.filter((r) => idsIguais(r.avaliacaoId, a.id)).length },
      ],
      linhas: [...avaliacoes].sort((a, b) => String(a.data).localeCompare(String(b.data))),
    }],

    notas: () => [{
      titulo: 'Notas',
      colunas: [
        { titulo: 'Data', valor: (r) => formatarData(avaliacao(r.avaliacaoId)?.data) },
        { titulo: 'Avaliação', valor: (r) => avaliacao(r.avaliacaoId)?.titulo },
        { titulo: 'Turma', valor: (r) => nomeTurma(avaliacao(r.avaliacaoId)?.turmaId) },
        { titulo: 'Aluno', valor: (r) => aluno(r.alunoId)?.nome },
        { titulo: 'Matrícula', valor: (r) => aluno(r.alunoId)?.matricula },
        { titulo: 'Nota', valor: (r) => formatarNota(notaDoResultado(r)) },
        { titulo: 'Menção', valor: (r) => mencaoDoResultado(r, dados.mencoes) },
        { titulo: 'Acerto (%)', valor: (r) => (r.percentualAcerto === null ? '' : formatarNota(r.percentualAcerto)) },
        { titulo: 'Observação', valor: (r) => r.observacao },
      ],
      linhas: dados.resultados.filter((r) => avaliacoes.some((a) => idsIguais(a.id, r.avaliacaoId)) && aluno(r.alunoId)),
    }],

    boletim: () => turmas.map((turma) => {
      const base = dadosDaTurma(turma.id, dados);
      const porTrimestre = TRIMESTRES.map((t) => calcularBoletim({ ...base, trimestre: t }));
      const anual = calcularBoletim(base);
      return {
        titulo: `Boletim — ${turma.nome}`,
        subtitulo: 'Médias ponderadas pelo peso de cada avaliação; frequência pela chamada.',
        colunas: [
          { titulo: 'Aluno', valor: (i) => anual[i].aluno.nome },
          { titulo: 'Matrícula', valor: (i) => anual[i].aluno.matricula },
          ...TRIMESTRES.map((t, indice) => ({ titulo: `${t}º tri`, valor: (i) => formatarNota(porTrimestre[indice][i].media) })),
          { titulo: 'Média anual', valor: (i) => formatarNota(anual[i].media) },
          { titulo: 'Faltas', valor: (i) => anual[i].faltas },
          { titulo: 'Frequência', valor: (i) => (anual[i].percentual === null ? '—' : `${anual[i].percentual}%`) },
          { titulo: 'Situação', valor: (i) => anual[i].situacao },
        ],
        linhas: anual.map((_, i) => i),
      };
    }),

    frequencia: () => [{
      titulo: 'Chamada',
      colunas: [
        { titulo: 'Data', valor: (f) => formatarData(f.data) },
        { titulo: 'Turma', valor: (f) => nomeTurma(f.turmaId) },
        { titulo: 'Aluno', valor: (f) => aluno(f.alunoId)?.nome },
        { titulo: 'Situação', valor: (f) => (f.presente ? 'Presente' : 'Falta') },
        { titulo: 'Justificativa', valor: (f) => f.justificativa },
      ],
      linhas: dados.frequencias.filter((f) => naTurma(f.turmaId) && aluno(f.alunoId)),
    }],

    diario: () => [{
      titulo: 'Diário de classe',
      colunas: [
        { titulo: 'Data', valor: (c) => formatarData(c.dataAula || c.createdAt) },
        { titulo: 'Turma', valor: (c) => nomeTurma(c.turmaId) },
        { titulo: 'Aula', valor: (c) => c.titulo },
        { titulo: 'Conteúdo / observações', valor: (c) => c.descricao },
        { titulo: 'Material', valor: (c) => c.link },
      ],
      linhas: dados.conteudos.filter((c) => naTurma(c.turmaId)),
    }],
  };

  return conjuntos.flatMap((conjunto) => construtores[conjunto]());
}
