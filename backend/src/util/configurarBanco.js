const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function principal() {
  const caminhoSql = path.join(__dirname, '..', 'sql', 'easy_class_mysql.sql');
  const sql = fs.readFileSync(caminhoSql, 'utf8');

  console.log('[setup] Conectando ao MySQL em %s:%s como "%s"...',
    process.env.DB_HOST || '127.0.0.1',
    process.env.DB_PORTA || 3306,
    process.env.DB_USUARIO || 'root');

  const conexao = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORTA || 3306),
    user: process.env.DB_USUARIO || 'root',
    password: process.env.DB_SENHA || '',
    multipleStatements: true,
  });

  try {
    console.log('[setup] Executando easy_class_mysql.sql (criando banco, tabelas e dados)...');
    await conexao.query(sql);
    console.log('[setup] Banco "easy_class" criado/atualizado com sucesso.');

    // Gera hashes reais para as senhas de exemplo (o SQL usa placeholder).
    await definirSenhasPadrao(conexao);
    console.log('[setup] Concluido! Usuarios de exemplo prontos para login.');
  } finally {
    await conexao.end();
  }
}

// Substitui o placeholder de senha do SQL por um hash bcrypt real (senha "123456").
async function definirSenhasPadrao(conexao) {
  const bcrypt = require('bcryptjs');
  const hash = await bcrypt.hash('123456', 10);
  await conexao.query(
    "UPDATE easy_class.users SET senha_hash = ? WHERE senha_hash = 'HASH_DA_SENHA_AQUI'",
    [hash]
  );
  console.log('[setup] Senha padrao "123456" aplicada aos usuarios de exemplo.');
}

principal().catch((erro) => {
  console.error('[setup] ERRO:', erro.message);
  console.error('\nVerifique se:');
  console.error(' - O servidor MySQL (MySQL Workbench) esta rodando');
  console.error(' - As credenciais no arquivo .env estao corretas');
  process.exit(1);
});
