// Traduz erros comuns do MySQL em respostas HTTP amigaveis.
function tratarErro(err, req, res, _proximo) {
  console.error('[erro]', err.message);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ sucesso: false, erro: 'Registro duplicado (valor unico ja existe).' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ sucesso: false, erro: 'Violacao de integridade referencial.' });
  }
  if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    return res.status(503).json({ sucesso: false, erro: 'Sem conexao com o banco de dados MySQL.' });
  }

  return res.status(err.status || 500).json({
    sucesso: false,
    erro: err.message || 'Erro interno do servidor.',
  });
}

module.exports = tratarErro;
