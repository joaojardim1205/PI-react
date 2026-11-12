// Erros do MySQL causados por valor invalido enviado pelo cliente (viram 400).
const ERROS_DE_VALOR = new Set([
  'ER_TRUNCATED_WRONG_VALUE',
  'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD',
  'WARN_DATA_TRUNCATED',
  'ER_DATA_TOO_LONG',
  'ER_WARN_DATA_OUT_OF_RANGE',
  'ER_BAD_NULL_ERROR',
  'ER_NO_DEFAULT_FOR_FIELD',
]);

// Traduz erros comuns do MySQL em respostas HTTP amigaveis.
function tratarErro(err, req, res, _proximo) {
  if (process.env.NODE_ENV !== 'test') console.error('[erro]', err.code || '', err.message);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ sucesso: false, erro: 'Ja existe um registro com esses dados (valor unico repetido).' });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ sucesso: false, erro: 'Nao e possivel excluir: ha outros registros vinculados a este.' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(409).json({ sucesso: false, erro: 'Registro vinculado nao encontrado.' });
  }
  if (ERROS_DE_VALOR.has(err.code)) {
    return res.status(400).json({ sucesso: false, erro: 'Valor invalido em um dos campos enviados.' });
  }
  if (['ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE'].includes(err.code)) {
    return res.status(503).json({ sucesso: false, erro: 'Sem conexao com o banco de dados MySQL (rode "npm run db:setup").' });
  }
  // Erros do proprio Express (ex.: JSON mal formado) ja trazem status 4xx.
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ sucesso: false, erro: err.expose ? err.message : 'Requisicao invalida.' });
  }

  return res.status(500).json({ sucesso: false, erro: 'Erro interno do servidor.' });
}

module.exports = tratarErro;
