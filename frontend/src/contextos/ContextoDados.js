import React, {
  createContext, useContext, useState, useCallback, useMemo, useEffect,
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
  const [turmas, setTurmas] = useState([]);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [resultados, setResultados] = useState([]);
  const [tiposAvaliacao, setTiposAvaliacao] = useState([]);
  const [mencoes, setMencoes] = useState([]);
  const [carregandoDados, setCarregandoDados] = useState(false);
  const [erroDados, setErroDados] = useState(null);

  const limparDados = useCallback(() => {
    setProfessores([]);
    setAlunos([]);
    setInstituicoes([]);
    setTurmas([]);
    setAvaliacoes([]);
    setResultados([]);
    setTiposAvaliacao([]);
    setMencoes([]);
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
      setTurmas((dados.turmas || []).map(normalizarTurma));
      setAvaliacoes((dados.avaliacoes || []).map(normalizarAvaliacao));
      setResultados((dados.resultados || []).map(normalizarResultado));
      setTiposAvaliacao((dados.tiposAvaliacao || []).map(normalizarTipo));
      setMencoes((dados.mencoes || []).map(normalizarMencao));
      return dados;
    } catch (erro) {
      setErroDados(erro.message || 'Não foi possível carregar os dados.');
      throw erro;
    } finally {
      setCarregandoDados(false);
    }
  }, [usuario, limparDados]);

  useEffect(() => {
    recarregarDados().catch(() => {});
  }, [recarregarDados]);

  const instituicaoPadrao = useCallback(() => (
    usuario?.instituicaoId || usuario?.instituicoes?.[0] || instituicoes[0]?.id || null
  ), [usuario, instituicoes]);

  const buscarInstituicaoPorId = useCallback((id) => instituicoes.find((i) => idsIguais(i.id, id)), [instituicoes]);
  const buscarTurmaPorId = useCallback((id) => turmas.find((t) => idsIguais(t.id, id)), [turmas]);
  const buscarTurmasPorInstituicao = useCallback((id) => turmas.filter((t) => idsIguais(t.instituicaoId, id)), [turmas]);
  const buscarAlunoPorId = useCallback((id) => alunos.find((a) => idsIguais(a.id, id)), [alunos]);
  const buscarAlunosPorTurma = useCallback((id) => alunos.filter((a) => idsIguais(a.turmaId, id)), [alunos]);
  const buscarAvaliacoesPorTurma = useCallback((id) => avaliacoes.filter((a) => idsIguais(a.turmaId, id)), [avaliacoes]);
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

  const adicionarTurma = useCallback(async ({ nome, serie, instituicaoId }) => {
    const criado = normalizarTurma(await api.post('/turmas', {
      nome,
      serie: serie || 'Ensino Médio',
      instituicao_id: instituicaoId || instituicaoPadrao(),
      professor_id: usuario?.papel === 'professor' ? usuario.id : null,
    }));
    setTurmas((lista) => [...lista, criado]);
    return criado;
  }, [instituicaoPadrao, usuario]);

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

  const removerAvaliacao = useCallback(async (id) => {
    await api.del(`/avaliacoes/${id}`);
    setAvaliacoes((lista) => lista.filter((item) => !idsIguais(item.id, id)));
    setResultados((lista) => lista.filter((item) => !idsIguais(item.avaliacaoId, id)));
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
    professores, alunos, instituicoes, turmas, avaliacoes, resultados, tiposAvaliacao, mencoes,
    carregandoDados, erroDados, recarregarDados,
    buscarInstituicaoPorId, buscarTurmaPorId, buscarTurmasPorInstituicao, buscarAlunoPorId,
    buscarAlunosPorTurma, buscarAvaliacoesPorTurma, buscarAvaliacaoPorId,
    buscarResultadoPorAvaliacaoEAluno, buscarResultadosPorAvaliacao, buscarTipoPorId, buscarMencaoPorCodigo,
    adicionarInstituicao, removerInstituicao, adicionarTurma,
    adicionarAluno, removerAluno, adicionarProfessor, removerProfessor,
    adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao,
    adicionarMencao, atualizarMencao, removerMencao,
    adicionarAvaliacao, removerAvaliacao, salvarResultado,
  }), [
    professores, alunos, instituicoes, turmas, avaliacoes, resultados, tiposAvaliacao, mencoes,
    carregandoDados, erroDados, recarregarDados,
    buscarInstituicaoPorId, buscarTurmaPorId, buscarTurmasPorInstituicao, buscarAlunoPorId,
    buscarAlunosPorTurma, buscarAvaliacoesPorTurma, buscarAvaliacaoPorId,
    buscarResultadoPorAvaliacaoEAluno, buscarResultadosPorAvaliacao, buscarTipoPorId, buscarMencaoPorCodigo,
    adicionarInstituicao, removerInstituicao, adicionarTurma,
    adicionarAluno, removerAluno, adicionarProfessor, removerProfessor,
    adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao,
    adicionarMencao, atualizarMencao, removerMencao,
    adicionarAvaliacao, removerAvaliacao, salvarResultado,
  ]);

  return <ContextoDados.Provider value={valor}>{children}</ContextoDados.Provider>;
}

export function useDados() {
  const contexto = useContext(ContextoDados);
  if (!contexto) throw new Error('useDados deve ser usado dentro de ProvedorDados');
  return contexto;
}
