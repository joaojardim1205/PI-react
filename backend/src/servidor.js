require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { testarConexao, configuracao } = require('./config/bancoDados');
const api = require('./rotas');
const tratarErro = require('./middlewares/tratarErro');

const app = express();
const PORTA = Number(process.env.PORTA || 3333);

app.use(cors({ origin: process.env.CORS_ORIGEM || '*' }));
app.use(express.json({ limit: '2mb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use((req, _res, proximo) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
    proximo();
  });
}

app.get('/health', (req, res) => res.json({ sucesso: true, status: 'ok' }));

app.use('/api', api);

app.use((req, res) => {
  res.status(404).json({ sucesso: false, erro: 'Rota nao encontrada.' });
});

app.use(tratarErro);

// Testa o banco (sem bloquear o arranque) e sobe o servidor HTTP.
async function iniciar() {
  try {
    await testarConexao();
    console.log(`[db] Conectado ao MySQL em ${configuracao.host}:${configuracao.port} (banco "${configuracao.database}")`);
  } catch (e) {
    console.warn('[db] AVISO: nao foi possivel conectar ao MySQL agora.');
    console.warn(`      ${e.message}`);
    console.warn('      O servidor vai subir mesmo assim; verifique o .env e rode "npm run db:setup".');
  }

  app.listen(PORTA, '0.0.0.0', () => {
    console.log(`[api] Easy Class API rodando em http://localhost:${PORTA}`);
    console.log(`[api] Documentacao rapida: http://localhost:${PORTA}/api`);
  });
}

// So sobe o servidor quando executado direto (os testes importam o app).
if (require.main === module) iniciar();

module.exports = app;
