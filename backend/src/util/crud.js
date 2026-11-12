const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('./resposta');

/**
 * opcoes.escopo — para tabelas SEM instituicao_id, diz como chegar na instituicao
 * por uma coluna "pai": { campo: 'turma_id', sql: 'SELECT id FROM turmas WHERE instituicao_id = ?' }.
 * Assim usuarios nao-ADMIN so enxergam/alteram registros da propria instituicao.
 */
function criarCrud(tabela, campos, opcoes = {}) {
  const ordenarPor = opcoes.ordenarPor || 'id';
  const camposObrigatorios = opcoes.camposObrigatorios || [];
  const temInstituicao = campos.includes('instituicao_id');
  const escopo = opcoes.escopo || null;
  // Colunas que apontam para outro registro e precisam ser da mesma escola: { campo: sqlEscopo }.
  const referencias = { ...(opcoes.referencias || {}), ...(escopo ? { [escopo.campo]: escopo.sql } : {}) };
  const ehAdmin = (req) => req.usuario?.role === 'ADMIN';

  function aplicarEscopo(req, filtros, valores) {
    if (!ehAdmin(req)) {
      if (temInstituicao) {
        filtros.push('instituicao_id = ?');
        valores.push(req.usuario.instituicaoId);
      } else if (escopo) {
        filtros.push(`${escopo.campo} IN (${escopo.sql})`);
        valores.push(req.usuario.instituicaoId);
      }
    }
  }

  // Escola contra a qual as referencias sao conferidas: a do usuario; para o ADMIN,
  // a escola do proprio registro (tabelas filhas do ADMIN nao sao conferidas).
  async function instituicaoAlvo(req, dados) {
    if (!ehAdmin(req)) return req.usuario.instituicaoId;
    if (!temInstituicao) return null;
    if (dados.instituicao_id !== undefined) return dados.instituicao_id;
    if (!req.params.id) return null;
    const [linhas] = await pool.query(`SELECT instituicao_id FROM ${tabela} WHERE id = ?`, [req.params.id]);
    return linhas[0]?.instituicao_id ?? null;
  }

  // Confere se cada registro vinculado (turma, professor, disciplina...) e da mesma escola.
  async function referenciasPermitidas(req, dados) {
    const informados = Object.keys(referencias).filter((campo) => dados[campo] !== undefined && dados[campo] !== null);
    if (!informados.length) return true;
    const instituicaoId = await instituicaoAlvo(req, dados);
    if (instituicaoId === null || instituicaoId === undefined) return true;
    for (const campo of informados) {
      const [linhas] = await pool.query(
        `SELECT 1 FROM (${referencias[campo]}) AS permitidos WHERE id = ? LIMIT 1`,
        [instituicaoId, dados[campo]]
      );
      if (!linhas.length) return false;
    }
    return true;
  }

  function coletarDados(req) {
    const dados = {};
    for (const campo of campos) {
      if (req.body[campo] !== undefined) dados[campo] = req.body[campo];
      // Chave estrangeira vazia vinda de formulario vira NULL (o MySQL recusaria '').
      if (campo.endsWith('_id') && dados[campo] === '') dados[campo] = null;
    }
    return dados;
  }

  const listar = assincrono(async (req, res) => {
    const filtros = [];
    const valores = [];
    for (const campo of campos) {
      if (req.query[campo] !== undefined) {
        filtros.push(`${campo} = ?`);
        valores.push(req.query[campo]);
      }
    }
    aplicarEscopo(req, filtros, valores);
    if (opcoes.apenasAtivos && !req.query.incluir_inativos) {
      filtros.push(`${opcoes.apenasAtivos} = 1`);
    }
    const onde = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';
    const [linhas] = await pool.query(
      `SELECT * FROM ${tabela} ${onde} ORDER BY ${ordenarPor}`,
      valores
    );
    return ok(res, linhas);
  });

  const obter = assincrono(async (req, res) => {
    const filtros = ['id = ?'];
    const valores = [req.params.id];
    aplicarEscopo(req, filtros, valores);
    const [linhas] = await pool.query(
      `SELECT * FROM ${tabela} WHERE ${filtros.join(' AND ')}`,
      valores
    );
    if (!linhas[0]) return erro(res, 'Registro nao encontrado.', 404);
    return ok(res, linhas[0]);
  });

  const criar = assincrono(async (req, res) => {
    const dados = coletarDados(req);
    // Sem escola informada, cria na escola do usuario (so na criacao: editar nunca muda a escola).
    if (temInstituicao && dados.instituicao_id === undefined && req.usuario?.instituicaoId) {
      dados.instituicao_id = req.usuario.instituicaoId;
    }
    if (temInstituicao && !ehAdmin(req) &&
        Number(dados.instituicao_id) !== Number(req.usuario.instituicaoId)) {
      return erro(res, 'Nao e permitido criar registro em outra instituicao.', 403);
    }
    const ausentes = camposObrigatorios.filter((campo) => dados[campo] === undefined || dados[campo] === null || dados[campo] === '');
    if (ausentes.length) return erro(res, `Campos obrigatorios: ${ausentes.join(', ')}.`, 400);
    if (!Object.keys(dados).length) return erro(res, 'Nenhum campo valido informado.', 400);
    if (!(await referenciasPermitidas(req, dados))) return erro(res, 'Registro vinculado nao encontrado na sua instituicao.', 403);

    // Registro removido logicamente com a mesma chave unica (ex.: matricula) e reativado.
    if (opcoes.remocaoLogica && opcoes.reativarPor?.every((campo) => dados[campo] !== undefined)) {
      const [inativos] = await pool.query(
        `SELECT id FROM ${tabela} WHERE ${opcoes.reativarPor.map((campo) => `${campo} = ?`).join(' AND ')} AND ${opcoes.remocaoLogica} = 0 LIMIT 1`,
        opcoes.reativarPor.map((campo) => dados[campo])
      );
      if (inativos[0]) {
        const atribuicoes = [...Object.keys(dados).map((campo) => `${campo} = ?`), `${opcoes.remocaoLogica} = 1`].join(', ');
        await pool.query(`UPDATE ${tabela} SET ${atribuicoes} WHERE id = ?`, [...Object.values(dados), inativos[0].id]);
        const [linhas] = await pool.query(`SELECT * FROM ${tabela} WHERE id = ?`, [inativos[0].id]);
        return ok(res, linhas[0], 201);
      }
    }

    const colunas = Object.keys(dados);
    const marcadores = colunas.map(() => '?').join(', ');
    const [resultado] = await pool.query(
      `INSERT INTO ${tabela} (${colunas.join(', ')}) VALUES (${marcadores})`,
      Object.values(dados)
    );
    const [linhas] = await pool.query(`SELECT * FROM ${tabela} WHERE id = ?`, [resultado.insertId]);
    return ok(res, linhas[0], 201);
  });

  const atualizar = assincrono(async (req, res) => {
    const dados = coletarDados(req);
    if (temInstituicao && !ehAdmin(req) &&
        dados.instituicao_id !== undefined && Number(dados.instituicao_id) !== Number(req.usuario.instituicaoId)) {
      return erro(res, 'Nao e permitido mover o registro para outra instituicao.', 403);
    }
    if (!Object.keys(dados).length) return erro(res, 'Nenhum campo valido informado.', 400);
    if (!(await referenciasPermitidas(req, dados))) return erro(res, 'Registro vinculado nao encontrado na sua instituicao.', 403);

    const filtros = ['id = ?'];
    const valoresFiltro = [req.params.id];
    aplicarEscopo(req, filtros, valoresFiltro);
    const atribuicoes = Object.keys(dados).map((campo) => `${campo} = ?`).join(', ');
    const [resultado] = await pool.query(
      `UPDATE ${tabela} SET ${atribuicoes} WHERE ${filtros.join(' AND ')}`,
      [...Object.values(dados), ...valoresFiltro]
    );
    if (!resultado.affectedRows) return erro(res, 'Registro nao encontrado.', 404);
    const [linhas] = await pool.query(`SELECT * FROM ${tabela} WHERE id = ?`, [req.params.id]);
    return ok(res, linhas[0]);
  });

  const remover = assincrono(async (req, res) => {
    const filtros = ['id = ?'];
    const valores = [req.params.id];
    aplicarEscopo(req, filtros, valores);
    const sql = opcoes.remocaoLogica
      ? `UPDATE ${tabela} SET ${opcoes.remocaoLogica} = 0 WHERE ${filtros.join(' AND ')}`
      : `DELETE FROM ${tabela} WHERE ${filtros.join(' AND ')}`;
    const [resultado] = await pool.query(sql, valores);
    if (!resultado.affectedRows) return erro(res, 'Registro nao encontrado.', 404);
    return ok(res, opcoes.remocaoLogica ? { desativado: true } : { removido: true });
  });

  return { listar, obter, criar, atualizar, remover };
}

// Subconsultas reutilizaveis: ids visiveis para uma instituicao (parametro "?").
const ESCOPO = {
  turmas: 'SELECT id FROM turmas WHERE instituicao_id = ?',
  alunos: 'SELECT id FROM alunos WHERE instituicao_id = ?',
  avaliacoes: 'SELECT a.id FROM avaliacoes a JOIN turmas t ON t.id = a.turma_id WHERE t.instituicao_id = ?',
  grupos: 'SELECT g.id FROM grupos g JOIN turmas t ON t.id = g.turma_id WHERE t.instituicao_id = ?',
  usuarios: 'SELECT id FROM users WHERE instituicao_id = ?',
  disciplinas: 'SELECT id FROM disciplinas WHERE instituicao_id = ?',
  tiposAvaliacao: 'SELECT id FROM tipos_avaliacao WHERE instituicao_id = ?',
};

module.exports = { criarCrud, ESCOPO };
