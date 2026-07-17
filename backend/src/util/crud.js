const { pool } = require('../config/bancoDados');
const { assincrono, ok, erro } = require('./resposta');

function criarCrud(tabela, campos, opcoes = {}) {
  const ordenarPor = opcoes.ordenarPor || 'id';
  const camposObrigatorios = opcoes.camposObrigatorios || [];
  const temInstituicao = campos.includes('instituicao_id');

  function aplicarEscopo(req, filtros, valores, prefixo = '') {
    if (temInstituicao && req.usuario && req.usuario.role !== 'ADMIN') {
      filtros.push(`${prefixo}instituicao_id = ?`);
      valores.push(req.usuario.instituicaoId);
    }
    if (opcoes.apenasAtivos && !req.query.incluir_inativos) {
      filtros.push(`${prefixo}${opcoes.apenasAtivos} = 1`);
    }
  }

  function coletarDados(req) {
    const dados = {};
    for (const campo of campos) {
      if (req.body[campo] !== undefined) dados[campo] = req.body[campo];
    }
    if (temInstituicao && dados.instituicao_id === undefined && req.usuario?.instituicaoId) {
      dados.instituicao_id = req.usuario.instituicaoId;
    }
    return dados;
  }

  const listar = assincrono(async (req, res) => {
    const filtrosPermitidos = new Set(campos.concat([
      'instituicao_id', 'turma_id', 'professor_id', 'avaliacao_id',
      'aluno_id', 'disciplina_id', 'tipo_id',
    ]));
    const filtros = [];
    const valores = [];
    for (const campo of filtrosPermitidos) {
      if (req.query[campo] !== undefined) {
        filtros.push(`${campo} = ?`);
        valores.push(req.query[campo]);
      }
    }
    aplicarEscopo(req, filtros, valores);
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
    if (temInstituicao && req.usuario?.role !== 'ADMIN' &&
        Number(dados.instituicao_id) !== Number(req.usuario.instituicaoId)) {
      return erro(res, 'Nao e permitido criar registro em outra instituicao.', 403);
    }
    const ausentes = camposObrigatorios.filter((campo) => dados[campo] === undefined || dados[campo] === null || dados[campo] === '');
    if (ausentes.length) return erro(res, `Campos obrigatorios: ${ausentes.join(', ')}.`, 400);
    if (!Object.keys(dados).length) return erro(res, 'Nenhum campo valido informado.', 400);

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
    if (temInstituicao && req.usuario?.role !== 'ADMIN' &&
        dados.instituicao_id !== undefined && Number(dados.instituicao_id) !== Number(req.usuario.instituicaoId)) {
      return erro(res, 'Nao e permitido mover o registro para outra instituicao.', 403);
    }
    if (!Object.keys(dados).length) return erro(res, 'Nenhum campo valido informado.', 400);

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

module.exports = { criarCrud };
