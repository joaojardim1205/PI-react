import React, {
  createContext, useContext, useState, useCallback, useMemo, useEffect, useRef,
} from 'react';
import { api } from '../servicos/api';
import {
  normalizarInstituicao, normalizarUsuario, normalizarDisciplina, normalizarTurma, normalizarAluno, normalizarTipo,
  normalizarMencao, normalizarAvaliacao, normalizarQuestao, normalizarConteudo, normalizarFrequencia, normalizarGrupo,
  normalizarResultado,
} from '../servicos/normalizadores';
import { idsIguais } from '../util/ids';
import { useAutenticacao } from './ContextoAutenticacao';

const ContextoDados = createContext(null);
// Número digitado num formulário, ou o padrão quando vazio/inválido.
const numeroOu = (valor, padrao) => (
  valor === '' || valor === null || valor === undefined || !Number.isFinite(Number(valor)) ? padrao : Number(valor)
);

const porId = (id) => (item) => idsIguais(item.id, id);
const trocar = (id, novo) => (lista) => lista.map((item) => (idsIguais(item.id, id) ? novo : item));
const semId = (id) => (lista) => lista.filter((item) => !idsIguais(item.id, id));

export function ProvedorDados({ children }) {
  const { usuario, sair } = useAutenticacao();
  const [professores, setProfessores] = useState([]);
  const [coordenadores, setCoordenadores] = useState([]);
  const [frequencias, setFrequencias] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [instituicoes, setInstituicoes] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [turmas, setTurmas] = useState([]);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [resultados, setResultados] = useState([]);
  const [tiposAvaliacao, setTiposAvaliacao] = useState([]);
  const [mencoes, setMencoes] = useState([]);
  const [conteudos, setConteudos] = useState([]);
  const [grupos, setGrupos] = useState([]);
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
    setCoordenadores([]);
    setFrequencias([]);
    setGrupos([]);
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
      setProfessores((dados.professores || []).map(normalizarUsuario));
      setCoordenadores((dados.coordenadores || []).map(normalizarUsuario));
      setFrequencias((dados.frequencias || []).map(normalizarFrequencia));
      setAlunos((dados.alunos || []).map(normalizarAluno));
      setInstituicoes((dados.instituicoes || []).map(normalizarInstituicao));
      setDisciplinas((dados.disciplinas || []).map(normalizarDisciplina));
      setTurmas((dados.turmas || []).map(normalizarTurma));
      setAvaliacoes((dados.avaliacoes || []).map(normalizarAvaliacao));
      setResultados((dados.resultados || []).map(normalizarResultado));
      setTiposAvaliacao((dados.tiposAvaliacao || []).map(normalizarTipo));
      setMencoes((dados.mencoes || []).map(normalizarMencao));
      setConteudos((dados.conteudos || []).map(normalizarConteudo));
      setGrupos((dados.grupos || []).map(normalizarGrupo));
      return dados;
    } catch (erro) {
      if (erro.status === 401) { sair(); return null; } // sessão expirada
      setErroDados(erro.message || 'Não foi possível carregar os dados.');
      throw erro;
    } finally {
      setCarregandoDados(false);
      if (!carregouRef.current) {
        carregouRef.current = true;
        setCarregandoInicial(false);
      }
    }
  }, [usuario, limparDados, sair]);

  useEffect(() => {
    recarregarDados().catch(() => {});
  }, [recarregarDados]);

  // Admin pode escolher a instituição; os demais sempre gravam na própria.
  const instituicaoPadrao = useCallback((escolhida) => (
    (usuario?.papel === 'admin' && escolhida) || usuario?.instituicaoId || instituicoes[0]?.id || null
  ), [usuario, instituicoes]);

  const buscarTurmaPorId = useCallback((id) => turmas.find((t) => idsIguais(t.id, id)), [turmas]);
  const buscarAlunoPorId = useCallback((id) => alunos.find((a) => idsIguais(a.id, id)), [alunos]);
  const buscarAlunosPorTurma = useCallback((id) => alunos.filter((a) => idsIguais(a.turmaId, id)), [alunos]);
  const buscarAvaliacoesPorTurma = useCallback((id) => avaliacoes.filter((a) => idsIguais(a.turmaId, id)), [avaliacoes]);
  const buscarConteudosPorTurma = useCallback((id) => conteudos.filter((c) => idsIguais(c.turmaId, id)), [conteudos]);
  const buscarFrequenciasPorTurma = useCallback((id) => frequencias.filter((f) => idsIguais(f.turmaId, id)), [frequencias]);
  const buscarGruposPorTurma = useCallback((id) => grupos.filter((g) => idsIguais(g.turmaId, id)), [grupos]);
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

  const adicionarInstituicao = useCallback(async ({ nome, endereco, telefone, email, cor }) => {
    const criado = normalizarInstituicao(await api.post('/instituicoes', {
      nome, endereco: endereco || null, telefone: telefone || null, email: email || null, cor: cor || '#2B4A49',
    }));
    setInstituicoes((lista) => [...lista, criado]);
    return criado;
  }, []);

  const removerInstituicao = useCallback(async (id) => {
    await api.del(`/instituicoes/${id}`);
    setInstituicoes((lista) => lista.filter((item) => !idsIguais(item.id, id)));
  }, []);

  const atualizarInstituicao = useCallback(async (id, { nome, endereco, telefone, email, cor }) => {
    const atualizada = normalizarInstituicao(await api.put(`/instituicoes/${id}`, {
      nome, endereco: endereco || null, telefone: telefone || null, email: email || null, cor,
    }));
    setInstituicoes((lista) => lista.map((item) => (idsIguais(item.id, id) ? atualizada : item)));
    return atualizada;
  }, []);

  const adicionarDisciplina = useCallback(async ({ nome, descricao, instituicaoId }) => {
    const criada = normalizarDisciplina(await api.post('/disciplinas', {
      instituicao_id: instituicaoPadrao(instituicaoId),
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
      serie: serie || null,
      instituicao_id: instituicaoPadrao(instituicaoId),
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

  const adicionarAluno = useCallback(async ({ nome, email, matricula, turmaId, responsavelNome, responsavelContato }) => {
    const turma = turmas.find((item) => idsIguais(item.id, turmaId));
    const criado = normalizarAluno(await api.post('/alunos', {
      nome,
      email: email || null,
      matricula,
      turma_id: turmaId,
      responsavel_nome: responsavelNome || null,
      responsavel_contato: responsavelContato || null,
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

  const atualizarAluno = useCallback(async (id, { nome, email, matricula, turmaId, responsavelNome, responsavelContato }) => {
    const atualizado = normalizarAluno(await api.put(`/alunos/${id}`, {
      nome,
      email: email || null,
      matricula,
      turma_id: turmaId,
      responsavel_nome: responsavelNome || null,
      responsavel_contato: responsavelContato || null,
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

  // Professores e coordenadores são usuários; muda só o papel e a lista local.
  const adicionarUsuario = useCallback(async (role, { nome, email, disciplina, senha, instituicaoId }) => {
    const criado = normalizarUsuario(await api.post('/usuarios', {
      nome,
      email,
      disciplina: disciplina || null,
      senha: senha || '123456',
      role,
      instituicao_id: instituicaoPadrao(instituicaoId),
    }));
    (role === 'COORDENADOR' ? setCoordenadores : setProfessores)((lista) => [...lista, criado]);
    return criado;
  }, [instituicaoPadrao]);

  const atualizarUsuario = useCallback(async (role, id, { nome, email, disciplina, senha, instituicaoId }) => {
    const atualizado = normalizarUsuario(await api.put(`/usuarios/${id}`, {
      nome,
      email,
      disciplina: disciplina || null,
      ...(senha ? { senha } : {}),
      ...(usuario?.papel === 'admin' && instituicaoId ? { instituicao_id: instituicaoId } : {}),
    }));
    (role === 'COORDENADOR' ? setCoordenadores : setProfessores)(trocar(id, atualizado));
    return atualizado;
  }, [usuario]);

  const removerUsuario = useCallback(async (role, id) => {
    await api.del(`/usuarios/${id}`);
    (role === 'COORDENADOR' ? setCoordenadores : setProfessores)(semId(id));
  }, []);

  const adicionarTipoAvaliacao = useCallback(async ({ nome, icone, cor, modo, descricao, instituicaoId }) => {
    const criado = normalizarTipo(await api.post('/tipos-avaliacao', {
      instituicao_id: instituicaoPadrao(instituicaoId),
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

  const adicionarMencao = useCallback(async ({ codigo, nome, cor, notaMin, notaMax, instituicaoId }) => {
    const criada = normalizarMencao(await api.post('/mencoes', {
      instituicao_id: instituicaoPadrao(instituicaoId),
      codigo,
      nome,
      cor: cor || '#9B8CE8',
      nota_min: numeroOu(notaMin, 0),
      nota_max: numeroOu(notaMax, 10),
    }));
    setMencoes((lista) => [...lista, criada]);
    return criada;
  }, [instituicaoPadrao]);

  const atualizarMencao = useCallback(async (id, { codigo, nome, cor, notaMin, notaMax }) => {
    const atualizada = normalizarMencao(await api.put(`/mencoes/${id}`, {
      codigo, nome, cor, nota_min: numeroOu(notaMin, 0), nota_max: numeroOu(notaMax, 10),
    }));
    setMencoes(trocar(id, atualizada));
    return atualizada;
  }, []);

  const removerMencao = useCallback(async (id) => {
    await api.del(`/mencoes/${id}`);
    setMencoes(semId(id));
  }, []);

  // O modo (nota, menção ou ambos) vem do tipo de avaliação escolhido.
  const adicionarAvaliacao = useCallback(async ({ titulo, tipo, turmaId, data, trimestre, peso, descricao }) => {
    const tipoEscolhido = tiposAvaliacao.find(porId(tipo));
    const turma = turmas.find(porId(turmaId));
    const criada = normalizarAvaliacao(await api.post('/avaliacoes', {
      turma_id: turmaId,
      professor_id: usuario?.papel === 'professor' ? usuario.id : (turma?.professorId || null),
      disciplina_id: turma?.disciplinaId || null,
      tipo_id: tipo || null,
      titulo,
      descricao: descricao || null,
      modo: tipoEscolhido?.modo || 'quantitativo',
      data_aplicacao: data,
      trimestre: Number(trimestre) || 1,
      peso: Number(peso) || 1,
    }));
    setAvaliacoes((lista) => [...lista, criada]);
    return criada;
  }, [usuario, tiposAvaliacao, turmas]);

  const atualizarAvaliacao = useCallback(async (id, { titulo, tipo, data, trimestre, peso, descricao }) => {
    const atual = avaliacoes.find((item) => idsIguais(item.id, id));
    const tipoEscolhido = tiposAvaliacao.find(porId(tipo));
    const atualizada = normalizarAvaliacao(await api.put(`/avaliacoes/${id}`, {
      titulo,
      tipo_id: tipo,
      modo: tipoEscolhido?.modo || atual?.modo,
      data_aplicacao: data,
      trimestre: Number(trimestre) || 1,
      peso: Number(peso) || 1,
      descricao: descricao || null,
    }));
    setAvaliacoes((lista) => lista.map((item) => (
      idsIguais(item.id, id) ? { ...atualizada, questoes: atual?.questoes || [] } : item
    )));
    return atualizada;
  }, [avaliacoes, tiposAvaliacao]);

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

  const ordenarDiario = (lista) => [...lista].sort((a, b) => (
    String(b.dataAula || b.createdAt).localeCompare(String(a.dataAula || a.createdAt))
  ));

  const adicionarConteudo = useCallback(async ({ turmaId, titulo, descricao, link, dataAula }) => {
    const criado = normalizarConteudo(await api.post('/conteudos', {
      turma_id: turmaId,
      professor_id: usuario?.id || null,
      titulo,
      descricao: descricao || null,
      link: link || null,
      data_aula: dataAula || null,
    }));
    setConteudos((lista) => ordenarDiario([criado, ...lista]));
    return criado;
  }, [usuario]);

  const atualizarConteudo = useCallback(async (id, { titulo, descricao, link, dataAula }) => {
    const atualizado = normalizarConteudo(await api.put(`/conteudos/${id}`, {
      titulo, descricao: descricao || null, link: link || null, data_aula: dataAula || null,
    }));
    setConteudos((lista) => ordenarDiario(trocar(id, atualizado)(lista)));
    return atualizado;
  }, []);

  const removerConteudo = useCallback(async (id) => {
    await api.del(`/conteudos/${id}`);
    setConteudos((lista) => lista.filter((item) => !idsIguais(item.id, id)));
  }, []);

  const salvarResultado = useCallback(async (avaliacaoId, alunoId, dados) => {
    const salvo = normalizarResultado(await api.post('/desempenhos', {
      avaliacao_id: avaliacaoId,
      aluno_id: alunoId,
      nota_numerica: dados.notaManual,
      mencao: dados.mencao,
      faltas: dados.faltas || 0,
      observacao_geral: dados.observacao,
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

  // Grupo de trabalho: grava nome/descrição e depois a lista de integrantes.
  const salvarGrupo = useCallback(async (id, { turmaId, nome, descricao, alunoIds }) => {
    const corpo = { nome, descricao: descricao || null };
    const salvo = normalizarGrupo(id
      ? await api.put(`/grupos/${id}`, corpo)
      : await api.post('/grupos', { ...corpo, turma_id: turmaId }));
    const integrantes = await api.put(`/grupos/${salvo.id}/alunos`, { aluno_ids: alunoIds || [] });
    const grupo = { ...salvo, alunoIds: integrantes.aluno_ids };
    setGrupos((lista) => (id ? trocar(id, grupo)(lista) : [...lista, grupo]));
    return grupo;
  }, []);

  const removerGrupo = useCallback(async (id) => {
    await api.del(`/grupos/${id}`);
    setGrupos(semId(id));
  }, []);

  // Grava a chamada de um dia inteiro e troca os registros locais daquele dia.
  const salvarChamada = useCallback(async (turmaId, data, registros) => {
    const salvos = (await api.put('/frequencias/chamada', {
      turma_id: turmaId,
      data,
      registros: registros.map((r) => ({ aluno_id: r.alunoId, presente: r.presente, justificativa: r.justificativa || null })),
    })).map(normalizarFrequencia);
    setFrequencias((lista) => [
      ...salvos,
      ...lista.filter((f) => !(idsIguais(f.turmaId, turmaId) && f.data === data)),
    ]);
    return salvos;
  }, []);

  const valor = useMemo(() => ({
    professores, coordenadores, alunos, instituicoes, disciplinas, turmas, avaliacoes, resultados,
    tiposAvaliacao, mencoes, conteudos, frequencias, grupos,
    carregandoDados, carregandoInicial, erroDados, recarregarDados,
    buscarTurmaPorId, buscarAlunoPorId,
    buscarAlunosPorTurma, buscarAvaliacoesPorTurma, buscarAvaliacaoPorId, buscarConteudosPorTurma, buscarFrequenciasPorTurma,
    buscarGruposPorTurma, salvarGrupo, removerGrupo,
    buscarResultadoPorAvaliacaoEAluno, buscarResultadosPorAvaliacao, buscarTipoPorId,
    adicionarInstituicao, removerInstituicao, atualizarInstituicao,
    adicionarDisciplina, atualizarDisciplina, removerDisciplina,
    adicionarTurma, atualizarTurma, removerTurma,
    adicionarAluno, removerAluno, atualizarAluno,
    adicionarUsuario, atualizarUsuario, removerUsuario,
    adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao,
    adicionarMencao, atualizarMencao, removerMencao,
    adicionarAvaliacao, atualizarAvaliacao, removerAvaliacao, salvarResultado, salvarChamada,
    adicionarQuestao, atualizarQuestao, removerQuestao,
    adicionarConteudo, atualizarConteudo, removerConteudo,
  }), [
    professores, coordenadores, alunos, instituicoes, disciplinas, turmas, avaliacoes, resultados,
    tiposAvaliacao, mencoes, conteudos, frequencias, grupos,
    carregandoDados, carregandoInicial, erroDados, recarregarDados,
    buscarTurmaPorId, buscarAlunoPorId,
    buscarAlunosPorTurma, buscarAvaliacoesPorTurma, buscarAvaliacaoPorId, buscarConteudosPorTurma, buscarFrequenciasPorTurma,
    buscarGruposPorTurma, salvarGrupo, removerGrupo,
    buscarResultadoPorAvaliacaoEAluno, buscarResultadosPorAvaliacao, buscarTipoPorId,
    adicionarInstituicao, removerInstituicao, atualizarInstituicao,
    adicionarDisciplina, atualizarDisciplina, removerDisciplina,
    adicionarTurma, atualizarTurma, removerTurma,
    adicionarAluno, removerAluno, atualizarAluno,
    adicionarUsuario, atualizarUsuario, removerUsuario,
    adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao,
    adicionarMencao, atualizarMencao, removerMencao,
    adicionarAvaliacao, atualizarAvaliacao, removerAvaliacao, salvarResultado, salvarChamada,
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

// Turmas ativas que o usuário acompanha: as próprias, para professor; todas, para coordenação/admin.
export function useTurmasDoUsuario() {
  const { usuario } = useAutenticacao();
  const { turmas } = useContext(ContextoDados);
  return useMemo(() => turmas
    .filter((t) => t.ativa && (usuario?.papel !== 'professor' || idsIguais(t.professorId, usuario.id)))
    .sort((a, b) => a.nome.localeCompare(b.nome)), [turmas, usuario]);
}
