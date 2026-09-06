import React, {
  createContext, useContext, useState, useCallback, useMemo, useEffect, useRef,
} from 'react';
import { api } from '../servicos/api';
import { useAutenticacao } from './ContextoAutenticacao';

const ContextoDados = createContext(null);
const idsIguais = (a, b) => String(a) === String(b);
const numero = (valor) => (valor === null || valor === undefined || valor === '' ? null : Number(valor));

function normalizarInstituicao(item) {
  return {
    id: item.id,
    nome: item.nome,
    cnpj: item.cnpj || '',
    endereco: item.endereco || '',
    telefone: item.telefone || '',
    email: item.email || '',
    cor: item.cor || '#2B4A49',
  };
}

function normalizarProfessor(item) {
  const instituicaoId = item.instituicaoId ?? item.instituicao_id;
  return {
    id: item.id,
    nome: item.nome,
    email: item.email,
    usuario: item.usuario || item.email,
    disciplina: item.disciplina || '',
    instituicaoId,
    instituicoes: item.instituicoes || (instituicaoId ? [instituicaoId] : []),
    papel: 'professor',
    ativo: item.ativo === undefined ? true : Boolean(item.ativo),
  };
}

function normalizarDisciplina(item) {
  return {
    id: item.id,
    instituicaoId: item.instituicaoId ?? item.instituicao_id,
    nome: item.nome,
    descricao: item.descricao || '',
  };
}

function normalizarTurma(item) {
  return {
    id: item.id,
    nome: item.nome,
    serie: item.serie || '',
    anoLetivo: item.anoLetivo ?? item.ano_letivo ?? null,
    periodo: item.periodo || '',
    descricao: item.descricao || '',
    instituicaoId: item.instituicaoId ?? item.instituicao_id,
    disciplinaId: item.disciplinaId ?? item.disciplina_id ?? null,
    professorId: item.professorId ?? item.professor_id ?? null,
    ativa: item.ativa === undefined ? true : Boolean(item.ativa),
    alunoIds: item.alunoIds || [],
  };
}

function normalizarAluno(item) {
  return {
    id: item.id,
    nome: item.nome,
    email: item.email || '',
    matricula: item.matricula,
    turmaId: item.turmaId ?? item.turma_id ?? null,
    instituicaoId: item.instituicaoId ?? item.instituicao_id,
    dataNascimento: item.dataNascimento ?? item.data_nascimento ?? null,
    responsavelNome: item.responsavelNome ?? item.responsavel_nome ?? '',
    responsavelContato: item.responsavelContato ?? item.responsavel_contato ?? '',
    observacoes: item.observacoes || '',
    papel: 'aluno',
  };
}

function normalizarTipo(item) {
  return {
    id: item.id,
    instituicaoId: item.instituicaoId ?? item.instituicao_id,
    nome: item.nome,
    icone: item.icone || 'document-text-outline',
    cor: item.cor || '#4D9ED5',
    modo: item.modo || 'quantitativo',
    descricao: item.descricao || '',
    removivel: item.removivel === undefined ? true : Boolean(item.removivel),
  };
}

function normalizarMencao(item) {
  return {
    id: item.id,
    instituicaoId: item.instituicaoId ?? item.instituicao_id,
    codigo: item.codigo,
    nome: item.nome,
    cor: item.cor || '#9B8CE8',
    notaMin: numero(item.notaMin ?? item.nota_min) ?? 0,
    notaMax: numero(item.notaMax ?? item.nota_max) ?? 10,
  };
}

function normalizarAvaliacao(item) {
  return {
    id: item.id,
    titulo: item.titulo,
    descricao: item.descricao || '',
    disciplina: item.disciplina || item.disciplina_id || 'Geral',
    disciplinaId: item.disciplinaId ?? item.disciplina_id ?? null,
    professorId: item.professorId ?? item.professor_id ?? null,
    tipo: item.tipo ?? item.tipo_id ?? null,
    turmaId: item.turmaId ?? item.turma_id,
    data: item.data ?? item.data_aplicacao,
    trimestre: Number(item.trimestre || 1),
    questoes: item.questoes || [],
    modo: item.modo || 'quantitativo',
    peso: numero(item.peso) ?? 1,
    publicada: Boolean(item.publicada),
  };
}

function normalizarQuestao(item) {
  return {
    id: item.id,
    avaliacaoId: item.avaliacaoId ?? item.avaliacao_id,
    enunciado: item.enunciado,
    competencia: item.competencia || '',
    peso: numero(item.peso) ?? 1,
    ordem: item.ordem ?? 1,
  };
}

function normalizarConteudo(item) {
  return {
    id: item.id,
    turmaId: item.turmaId ?? item.turma_id,
    professorId: item.professorId ?? item.professor_id ?? null,
    titulo: item.titulo,
    descricao: item.descricao || '',
    link: item.link || '',
    createdAt: item.createdAt ?? item.created_at ?? null,
  };
}

function normalizarResultado(item) {
  return {
    id: item.id,
    avaliacaoId: item.avaliacaoId ?? item.avaliacao_id,
    alunoId: item.alunoId ?? item.aluno_id,
    percentualAcerto: numero(item.percentualAcerto ?? item.percentual_acerto),
    notaManual: numero(item.notaManual ?? item.nota_numerica),
    mencao: item.mencao || null,
    faltas: Number(item.faltas || 0),
    status: item.status || 'CONCLUIDO',
    observacao: item.observacao ?? item.observacao_geral ?? '',
    respostas: item.respostas || [],
  };
}

export function ProvedorDados({ children }) {
  const { usuario } = useAutenticacao();
  const [professores, setProfessores] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [instituicoes, setInstituicoes] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [turmas, setTurmas] = useState([]);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [resultados, setResultados] = useState([]);
  const [tiposAvaliacao, setTiposAvaliacao] = useState([]);
  const [mencoes, setMencoes] = useState([]);
  const [conteudos, setConteudos] = useState([]);
  const [carregandoDados, setCarregandoDados] = useState(false);
  const [carregandoInicial, setCarregandoInicial] = useState(true);
  const [erroDados, setErroDados] = useState(null);
  const carregouRef = useRef(false);

  const limparDados = useCallback(() => {
    setProfessores([]);
    setAlunos([]);
    setInstituicoes([]);
    setDisciplinas([]);
    setTurmas([]);
    setAvaliacoes([]);
    setResultados([]);
    setTiposAvaliacao([]);
    setMencoes([]);
    setConteudos([]);
    carregouRef.current = false;
    setCarregandoInicial(true);
  }, []);

  const recarregarDados = useCallback(async () => {
    if (!usuario) {
      limparDados();
      return null;
    }
    setCarregandoDados(true);
    setErroDados(null);
    try {
      const dados = await api.get('/dados-iniciais');
      setProfessores((dados.professores || []).map(normalizarProfessor));
      setAlunos((dados.alunos || []).map(normalizarAluno));
      setInstituicoes((dados.instituicoes || []).map(normalizarInstituicao));
      setDisciplinas((dados.disciplinas || []).map(normalizarDisciplina));
      setTurmas((dados.turmas || []).map(normalizarTurma));
      setAvaliacoes((dados.avaliacoes || []).map(normalizarAvaliacao));
      setResultados((dados.resultados || []).map(normalizarResultado));
      setTiposAvaliacao((dados.tiposAvaliacao || []).map(normalizarTipo));
      setMencoes((dados.mencoes || []).map(normalizarMencao));
      setConteudos((dados.conteudos || []).map(normalizarConteudo));
      return dados;
    } catch (erro) {
      setErroDados(erro.message || 'Não foi possível carregar os dados.');
      throw erro;
    } finally {
      setCarregandoDados(false);
      if (!carregouRef.current) {
        carregouRef.current = true;
        setCarregandoInicial(false);
      }
    }
  }, [usuario, limparDados]);

  useEffect(() => {
    recarregarDados().catch(() => {});
  }, [recarregarDados]);

  const instituicaoPadrao = useCallback(() => (
    usuario?.instituicaoId || usuario?.instituicoes?.[0] || instituicoes[0]?.id || null
  ), [usuario, instituicoes]);

  const buscarInstituicaoPorId = useCallback((id) => instituicoes.find((i) => idsIguais(i.id, id)), [instituicoes]);
  const buscarDisciplinaPorId = useCallback((id) => disciplinas.find((d) => idsIguais(d.id, id)), [disciplinas]);
  const buscarDisciplinasPorInstituicao = useCallback((id) => disciplinas.filter((d) => idsIguais(d.instituicaoId, id)), [disciplinas]);
  const buscarTurmaPorId = useCallback((id) => turmas.find((t) => idsIguais(t.id, id)), [turmas]);
  const buscarTurmasPorInstituicao = useCallback((id) => turmas.filter((t) => idsIguais(t.instituicaoId, id)), [turmas]);
  const buscarAlunoPorId = useCallback((id) => alunos.find((a) => idsIguais(a.id, id)), [alunos]);
  const buscarAlunosPorTurma = useCallback((id) => alunos.filter((a) => idsIguais(a.turmaId, id)), [alunos]);
  const buscarAvaliacoesPorTurma = useCallback((id) => avaliacoes.filter((a) => idsIguais(a.turmaId, id)), [avaliacoes]);
  const buscarConteudosPorTurma = useCallback((id) => conteudos.filter((c) => idsIguais(c.turmaId, id)), [conteudos]);
  const buscarAvaliacaoPorId = useCallback((id) => avaliacoes.find((a) => idsIguais(a.id, id)), [avaliacoes]);
  const buscarResultadoPorAvaliacaoEAluno = useCallback(
    (avaliacaoId, alunoId) => resultados.find((r) => idsIguais(r.avaliacaoId, avaliacaoId) && idsIguais(r.alunoId, alunoId)),
    [resultados]
  );
  const buscarResultadosPorAvaliacao = useCallback(
    (avaliacaoId) => resultados.filter((r) => idsIguais(r.avaliacaoId, avaliacaoId)),
    [resultados]
  );
  const buscarTipoPorId = useCallback((id) => tiposAvaliacao.find((t) => idsIguais(t.id, id)), [tiposAvaliacao]);
  const buscarMencaoPorCodigo = useCallback((codigo) => mencoes.find((m) => m.codigo === codigo), [mencoes]);

  const adicionarInstituicao = useCallback(async ({ nome, endereco, cor }) => {
    const criado = normalizarInstituicao(await api.post('/instituicoes', { nome, endereco: endereco || null, cor: cor || '#2B4A49' }));
    setInstituicoes((lista) => [...lista, criado]);
    return criado;
  }, []);

  const removerInstituicao = useCallback(async (id) => {
    await api.del(`/instituicoes/${id}`);
    setInstituicoes((lista) => lista.filter((item) => !idsIguais(item.id, id)));
  }, []);

  const atualizarInstituicao = useCallback(async (id, { nome, endereco, cor }) => {
    const atualizada = normalizarInstituicao(await api.put(`/instituicoes/${id}`, { nome, endereco, cor }));
    setInstituicoes((lista) => lista.map((item) => (idsIguais(item.id, id) ? atualizada : item)));
    return atualizada;
  }, []);

  const adicionarDisciplina = useCallback(async ({ nome, descricao }) => {
    const criada = normalizarDisciplina(await api.post('/disciplinas', {
      instituicao_id: instituicaoPadrao(),
      nome,
      descricao: descricao || null,
    }));
    setDisciplinas((lista) => [...lista, criada]);
    return criada;
  }, [instituicaoPadrao]);

  const atualizarDisciplina = useCallback(async (id, { nome, descricao }) => {
    const atualizada = normalizarDisciplina(await api.put(`/disciplinas/${id}`, { nome, descricao: descricao || null }));
    setDisciplinas((lista) => lista.map((item) => (idsIguais(item.id, id) ? atualizada : item)));
    return atualizada;
  }, []);

  const removerDisciplina = useCallback(async (id) => {
    await api.del(`/disciplinas/${id}`);
    setDisciplinas((lista) => lista.filter((item) => !idsIguais(item.id, id)));
  }, []);

  const adicionarTurma = useCallback(async ({ nome, serie, instituicaoId, disciplinaId, professorId, anoLetivo, periodo, descricao }) => {
    const criado = normalizarTurma(await api.post('/turmas', {
      nome,
      serie: serie || 'Ensino Médio',
      instituicao_id: instituicaoId || instituicaoPadrao(),
      disciplina_id: disciplinaId || null,
      professor_id: professorId || (usuario?.papel === 'professor' ? usuario.id : null),
      ano_letivo: anoLetivo || null,
      periodo: periodo || null,
      descricao: descricao || null,
    }));
    setTurmas((lista) => [...lista, criado]);
    return criado;
  }, [instituicaoPadrao, usuario]);

  const atualizarTurma = useCallback(async (id, { nome, serie, disciplinaId, professorId, anoLetivo, periodo, descricao }) => {
    const atualizada = normalizarTurma(await api.put(`/turmas/${id}`, {
      nome, serie, disciplina_id: disciplinaId, professor_id: professorId,
      ano_letivo: anoLetivo, periodo, descricao,
    }));
    setTurmas((lista) => lista.map((item) => (idsIguais(item.id, id) ? { ...atualizada, alunoIds: item.alunoIds } : item)));
    return atualizada;
  }, []);

  const removerTurma = useCallback(async (id) => {
    await api.del(`/turmas/${id}`);
    setTurmas((lista) => lista.map((item) => (idsIguais(item.id, id) ? { ...item, ativa: false } : item)));
  }, []);

  const adicionarAluno = useCallback(async ({ nome, email, matricula, turmaId }) => {
    const turma = turmas.find((item) => idsIguais(item.id, turmaId));
    const criado = normalizarAluno(await api.post('/alunos', {
      nome,
      email: email || null,
      matricula,
      turma_id: turmaId,
      instituicao_id: turma?.instituicaoId || instituicaoPadrao(),
    }));
    setAlunos((lista) => [...lista, criado]);
    setTurmas((lista) => lista.map((item) => (
      idsIguais(item.id, turmaId) ? { ...item, alunoIds: [...(item.alunoIds || []), criado.id] } : item
    )));
    return criado;
  }, [turmas, instituicaoPadrao]);

  const removerAluno = useCallback(async (id) => {
    await api.del(`/alunos/${id}`);
    setAlunos((lista) => lista.filter((item) => !idsIguais(item.id, id)));
    setTurmas((lista) => lista.map((item) => ({
      ...item,
      alunoIds: (item.alunoIds || []).filter((alunoId) => !idsIguais(alunoId, id)),
    })));
  }, []);

  const atualizarAluno = useCallback(async (id, { nome, email, matricula, turmaId }) => {
    const atualizado = normalizarAluno(await api.put(`/alunos/${id}`, {
      nome, email: email || null, matricula, turma_id: turmaId,
    }));
    setAlunos((lista) => lista.map((item) => (idsIguais(item.id, id) ? atualizado : item)));
    setTurmas((lista) => lista.map((item) => {
      const semEsseAluno = { ...item, alunoIds: (item.alunoIds || []).filter((alunoId) => !idsIguais(alunoId, id)) };
      return idsIguais(item.id, turmaId)
        ? { ...semEsseAluno, alunoIds: [...semEsseAluno.alunoIds, id] }
        : semEsseAluno;
    }));
    return atualizado;
  }, []);

  const adicionarProfessor = useCallback(async ({ nome, email, usuario: login, disciplina, senha }) => {
    const criado = normalizarProfessor(await api.post('/usuarios', {
      nome,
      email: email || login,
      disciplina: disciplina || null,
      senha: senha || '123456',
      role: 'PROFESSOR',
      instituicao_id: instituicaoPadrao(),
    }));
    setProfessores((lista) => [...lista, criado]);
    return criado;
  }, [instituicaoPadrao]);

  const removerProfessor = useCallback(async (id) => {
    await api.del(`/usuarios/${id}`);
    setProfessores((lista) => lista.filter((item) => !idsIguais(item.id, id)));
  }, []);

  const atualizarProfessor = useCallback(async (id, { nome, email, disciplina }) => {
    const atualizado = normalizarProfessor(await api.put(`/usuarios/${id}`, { nome, email, disciplina: disciplina || null }));
    setProfessores((lista) => lista.map((item) => (idsIguais(item.id, id) ? atualizado : item)));
    return atualizado;
  }, []);

  const adicionarTipoAvaliacao = useCallback(async ({ nome, icone, cor, modo, descricao }) => {
    const criado = normalizarTipo(await api.post('/tipos-avaliacao', {
      instituicao_id: instituicaoPadrao(),
      nome,
      icone: icone || 'document-text-outline',
      cor: cor || '#4D9ED5',
      modo: modo || 'quantitativo',
      descricao: descricao || null,
      removivel: 1,
    }));
    setTiposAvaliacao((lista) => [...lista, criado]);
    return criado;
  }, [instituicaoPadrao]);

  const atualizarTipoAvaliacao = useCallback(async (id, dados) => {
    const atualizado = normalizarTipo(await api.put(`/tipos-avaliacao/${id}`, {
      nome: dados.nome,
      icone: dados.icone,
      cor: dados.cor,
      modo: dados.modo,
      descricao: dados.descricao,
    }));
    setTiposAvaliacao((lista) => lista.map((item) => (idsIguais(item.id, id) ? atualizado : item)));
    return atualizado;
  }, []);

  const removerTipoAvaliacao = useCallback(async (id) => {
    const tipo = tiposAvaliacao.find((item) => idsIguais(item.id, id));
    if (tipo && tipo.removivel === false) throw new Error('Este tipo de avaliação é padrão e não pode ser removido.');
    await api.del(`/tipos-avaliacao/${id}`);
    setTiposAvaliacao((lista) => lista.filter((item) => !idsIguais(item.id, id)));
  }, [tiposAvaliacao]);

  const adicionarMencao = useCallback(async ({ codigo, nome, cor, notaMin, notaMax }) => {
    const criada = normalizarMencao(await api.post('/mencoes', {
      instituicao_id: instituicaoPadrao(),
      codigo,
      nome,
      cor: cor || '#9B8CE8',
      nota_min: Number(notaMin) || 0,
      nota_max: Number(notaMax) || 10,
    }));
    setMencoes((lista) => [...lista, criada]);
    return criada;
  }, [instituicaoPadrao]);

  const atualizarMencao = useCallback(async (codigo, dados) => {
    const atual = mencoes.find((item) => item.codigo === codigo);
    if (!atual) throw new Error('Menção não encontrada.');
    const atualizada = normalizarMencao(await api.put(`/mencoes/${atual.id}`, {
      codigo: dados.codigo ?? codigo,
      nome: dados.nome,
      cor: dados.cor,
      nota_min: dados.notaMin,
      nota_max: dados.notaMax,
    }));
    setMencoes((lista) => lista.map((item) => (item.codigo === codigo ? atualizada : item)));
    return atualizada;
  }, [mencoes]);

  const removerMencao = useCallback(async (codigo) => {
    const atual = mencoes.find((item) => item.codigo === codigo);
    if (!atual) return;
    await api.del(`/mencoes/${atual.id}`);
    setMencoes((lista) => lista.filter((item) => item.codigo !== codigo));
  }, [mencoes]);

  const adicionarAvaliacao = useCallback(async ({ titulo, tipo, turmaId, disciplina, modo, peso }) => {
    const criada = normalizarAvaliacao(await api.post('/avaliacoes', {
      turma_id: turmaId,
      professor_id: usuario?.id || null,
      tipo_id: tipo || null,
      titulo,
      descricao: disciplina && disciplina !== 'Geral' ? disciplina : null,
      modo: modo || 'quantitativo',
      data_aplicacao: new Date().toISOString().slice(0, 10),
      trimestre: 1,
      peso: peso || 1,
      publicada: 0,
    }));
    setAvaliacoes((lista) => [...lista, criada]);
    return criada;
  }, [usuario]);

  const atualizarAvaliacao = useCallback(async (id, { titulo, tipo, data, trimestre, peso, publicada, descricao }) => {
    const atual = avaliacoes.find((item) => idsIguais(item.id, id));
    const atualizada = normalizarAvaliacao(await api.put(`/avaliacoes/${id}`, {
      titulo,
      tipo_id: tipo,
      data_aplicacao: data,
      trimestre,
      peso,
      publicada: publicada ? 1 : 0,
      descricao,
    }));
    setAvaliacoes((lista) => lista.map((item) => (
      idsIguais(item.id, id) ? { ...atualizada, questoes: atual?.questoes || [] } : item
    )));
    return atualizada;
  }, [avaliacoes]);

  const removerAvaliacao = useCallback(async (id) => {
    await api.del(`/avaliacoes/${id}`);
    setAvaliacoes((lista) => lista.filter((item) => !idsIguais(item.id, id)));
    setResultados((lista) => lista.filter((item) => !idsIguais(item.avaliacaoId, id)));
  }, []);

  const adicionarQuestao = useCallback(async ({ avaliacaoId, enunciado, competencia, peso, ordem }) => {
    const criada = normalizarQuestao(await api.post('/questoes', {
      avaliacao_id: avaliacaoId,
      enunciado,
      competencia: competencia || null,
      peso: peso || 1,
      ordem: ordem || 1,
    }));
    setAvaliacoes((lista) => lista.map((item) => (
      idsIguais(item.id, avaliacaoId)
        ? { ...item, questoes: [...item.questoes, criada].sort((a, b) => a.ordem - b.ordem) }
        : item
    )));
    return criada;
  }, []);

  const atualizarQuestao = useCallback(async (id, avaliacaoId, { enunciado, competencia, peso, ordem }) => {
    const atualizada = normalizarQuestao(await api.put(`/questoes/${id}`, {
      enunciado, competencia: competencia || null, peso, ordem,
    }));
    setAvaliacoes((lista) => lista.map((item) => (
      idsIguais(item.id, avaliacaoId)
        ? { ...item, questoes: item.questoes.map((q) => (idsIguais(q.id, id) ? atualizada : q)).sort((a, b) => a.ordem - b.ordem) }
        : item
    )));
    return atualizada;
  }, []);

  const removerQuestao = useCallback(async (id, avaliacaoId) => {
    await api.del(`/questoes/${id}`);
    setAvaliacoes((lista) => lista.map((item) => (
      idsIguais(item.id, avaliacaoId)
        ? { ...item, questoes: item.questoes.filter((q) => !idsIguais(q.id, id)) }
        : item
    )));
  }, []);

  const adicionarConteudo = useCallback(async ({ turmaId, titulo, descricao, link }) => {
    const criado = normalizarConteudo(await api.post('/conteudos', {
      turma_id: turmaId,
      professor_id: usuario?.id || null,
      titulo,
      descricao: descricao || null,
      link: link || null,
    }));
    setConteudos((lista) => [criado, ...lista]);
    return criado;
  }, [usuario]);

  const atualizarConteudo = useCallback(async (id, { titulo, descricao, link }) => {
    const atualizado = normalizarConteudo(await api.put(`/conteudos/${id}`, {
      titulo, descricao: descricao || null, link: link || null,
    }));
    setConteudos((lista) => lista.map((item) => (idsIguais(item.id, id) ? atualizado : item)));
    return atualizado;
  }, []);

  const removerConteudo = useCallback(async (id) => {
    await api.del(`/conteudos/${id}`);
    setConteudos((lista) => lista.filter((item) => !idsIguais(item.id, id)));
  }, []);

  const salvarResultado = useCallback(async (avaliacaoId, alunoId, dados) => {
    const salvo = normalizarResultado(await api.post('/desempenhos', {
      avaliacaoId,
      alunoId,
      notaManual: dados.notaManual,
      mencao: dados.mencao,
      faltas: dados.faltas,
      observacao: dados.observacao,
      respostas: dados.respostas,
    }));
    setResultados((lista) => {
      const indice = lista.findIndex((item) => idsIguais(item.avaliacaoId, avaliacaoId) && idsIguais(item.alunoId, alunoId));
      if (indice < 0) return [...lista, salvo];
      const copia = [...lista];
      copia[indice] = salvo;
      return copia;
    });
    return salvo;
  }, []);

  const valor = useMemo(() => ({
    professores, alunos, instituicoes, disciplinas, turmas, avaliacoes, resultados, tiposAvaliacao, mencoes, conteudos,
    carregandoDados, carregandoInicial, erroDados, recarregarDados,
    buscarInstituicaoPorId, buscarDisciplinaPorId, buscarDisciplinasPorInstituicao,
    buscarTurmaPorId, buscarTurmasPorInstituicao, buscarAlunoPorId,
    buscarAlunosPorTurma, buscarAvaliacoesPorTurma, buscarAvaliacaoPorId, buscarConteudosPorTurma,
    buscarResultadoPorAvaliacaoEAluno, buscarResultadosPorAvaliacao, buscarTipoPorId, buscarMencaoPorCodigo,
    adicionarInstituicao, removerInstituicao, atualizarInstituicao,
    adicionarDisciplina, atualizarDisciplina, removerDisciplina,
    adicionarTurma, atualizarTurma, removerTurma,
    adicionarAluno, removerAluno, atualizarAluno, adicionarProfessor, removerProfessor, atualizarProfessor,
    adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao,
    adicionarMencao, atualizarMencao, removerMencao,
    adicionarAvaliacao, atualizarAvaliacao, removerAvaliacao, salvarResultado,
    adicionarQuestao, atualizarQuestao, removerQuestao,
    adicionarConteudo, atualizarConteudo, removerConteudo,
  }), [
    professores, alunos, instituicoes, disciplinas, turmas, avaliacoes, resultados, tiposAvaliacao, mencoes, conteudos,
    carregandoDados, carregandoInicial, erroDados, recarregarDados,
    buscarInstituicaoPorId, buscarDisciplinaPorId, buscarDisciplinasPorInstituicao,
    buscarTurmaPorId, buscarTurmasPorInstituicao, buscarAlunoPorId,
    buscarAlunosPorTurma, buscarAvaliacoesPorTurma, buscarAvaliacaoPorId, buscarConteudosPorTurma,
    buscarResultadoPorAvaliacaoEAluno, buscarResultadosPorAvaliacao, buscarTipoPorId, buscarMencaoPorCodigo,
    adicionarInstituicao, removerInstituicao, atualizarInstituicao,
    adicionarDisciplina, atualizarDisciplina, removerDisciplina,
    adicionarTurma, atualizarTurma, removerTurma,
    adicionarAluno, removerAluno, atualizarAluno, adicionarProfessor, removerProfessor, atualizarProfessor,
    adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao,
    adicionarMencao, atualizarMencao, removerMencao,
    adicionarAvaliacao, atualizarAvaliacao, removerAvaliacao, salvarResultado,
    adicionarQuestao, atualizarQuestao, removerQuestao,
    adicionarConteudo, atualizarConteudo, removerConteudo,
  ]);

  return <ContextoDados.Provider value={valor}>{children}</ContextoDados.Provider>;
}

export function useDados() {
  const contexto = useContext(ContextoDados);
  if (!contexto) throw new Error('useDados deve ser usado dentro de ProvedorDados');
  return contexto;
}
