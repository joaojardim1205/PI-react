const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { configuracao } = require('../config/bancoDados');

// Recria o banco DB_NOME do zero: APAGA o banco inteiro e insere os dados de exemplo.
async function configurarBanco() {
  const caminhoSql = path.join(__dirname, '..', 'sql', 'easy_class_mysql.sql');
  // O script SQL usa "easy_class"; troca pelo nome configurado em DB_NOME.
  const sql = fs.readFileSync(caminhoSql, 'utf8').replace(/\beasy_class\b/g, configuracao.database);

  console.log('[setup] Conectando ao MySQL em %s:%s como "%s"...', configuracao.host, configuracao.port, configuracao.user);
  const conexao = await mysql.createConnection({
    host: configuracao.host,
    port: configuracao.port,
    user: configuracao.user,
    password: configuracao.password,
    multipleStatements: true,
  });

  try {
    console.log('[setup] Executando easy_class_mysql.sql (criando banco, tabelas e dados)...');
    await conexao.query(sql);
    console.log(`[setup] Banco "${configuracao.database}" criado/atualizado com sucesso.`);

    // Gera hashes reais para as senhas de exemplo (o SQL usa placeholder).
    const hash = await bcrypt.hash('123456', 10);
    await conexao.query(
      `UPDATE \`${configuracao.database}\`.users SET senha_hash = ? WHERE senha_hash = 'HASH_DA_SENHA_AQUI'`,
      [hash]
    );
    console.log('[setup] Concluido! Usuarios de exemplo prontos para login (senha "123456").');
  } finally {
    await conexao.end();
  }
}

if (require.main === module) {
  configurarBanco().catch((erro) => {
    console.error('[setup] ERRO:', erro.message);
    console.error('\nVerifique se:');
    console.error(' - O servidor MySQL esta rodando');
    console.error(' - As credenciais no arquivo .env estao corretas');
    process.exit(1);
  });
}

module.exports = { configurarBanco };
