const mysql = require('mysql2/promise');
require('dotenv').config();

const configuracao = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORTA || 3306),
  user: process.env.DB_USUARIO || 'root',
  password: process.env.DB_SENHA || 'root',
  database: process.env.DB_NOME || 'easy_class',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4_unicode_ci',
  dateStrings: true,
};

const pool = mysql.createPool(configuracao);

// Verifica a conexao no arranque; lanca erro se o MySQL nao responder.
async function testarConexao() {
  const conexao = await pool.getConnection();
  try {
    await conexao.query('SELECT 1');
  } finally {
    conexao.release();
  }
}

async function consultar(sql, parametros = []) {
  const [linhas] = await pool.query(sql, parametros);
  return linhas;
}

module.exports = { pool, testarConexao, consultar, configuracao };
