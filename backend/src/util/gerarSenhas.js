const bcrypt = require('bcryptjs');
const { pool } = require('../config/bancoDados');

async function principal() {
  const hash = await bcrypt.hash('123456', 10);
  const [resultado] = await pool.query(
    'UPDATE users SET senha_hash = ? WHERE role IN (?, ?, ?)',
    [hash, 'ADMIN', 'COORDENADOR', 'PROFESSOR']
  );
  console.log(`Senhas atualizadas: ${resultado.affectedRows} usuario(s). Senha = "123456"`);
  await pool.end();
}

principal().catch((e) => {
  console.error('ERRO:', e.message);
  process.exit(1);
});
