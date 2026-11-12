import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const PORTA_API = 3333;
const CHAVE_TOKEN = 'easyclass:token';
const CHAVE_SERVIDOR = 'easyclass:servidor';

/**
 * No Expo Go o app roda no celular, então "localhost" é o próprio celular.
 * O Expo informa o IP do computador que serve o bundle (hostUri = "192.168.0.10:8081");
 * a API roda nesse mesmo computador, só que na porta 3333.
 * Ordem: endereço salvo pelo usuário > EXPO_PUBLIC_API_URL > IP do Expo > emulador Android.
 */
function urlDetectada() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  const host = (Constants.expoConfig?.hostUri || '').split(':')[0];
  return host ? `http://${host}:${PORTA_API}` : `http://10.0.2.2:${PORTA_API}`;
}

let tokenEmMemoria = null;
let servidorPersonalizado; // undefined = ainda não lido do armazenamento

export async function obterUrlServidor() {
  if (servidorPersonalizado === undefined) {
    servidorPersonalizado = await AsyncStorage.getItem(CHAVE_SERVIDOR);
  }
  return servidorPersonalizado || urlDetectada();
}

// Salva um endereço manual (ex.: "192.168.0.10:3333"); vazio volta à detecção automática.
export async function definirUrlServidor(endereco) {
  let url = String(endereco || '').trim().replace(/\/+$/, '');
  if (url && !/^https?:\/\//.test(url)) url = `http://${url}`;
  if (url && !/:\d+$/.test(url)) url = `${url}:${PORTA_API}`;
  servidorPersonalizado = url || null;
  if (url) await AsyncStorage.setItem(CHAVE_SERVIDOR, url);
  else await AsyncStorage.removeItem(CHAVE_SERVIDOR);
  return obterUrlServidor();
}

export async function definirToken(token) {
  tokenEmMemoria = token || null;
  if (token) await AsyncStorage.setItem(CHAVE_TOKEN, token);
  else await AsyncStorage.removeItem(CHAVE_TOKEN);
}

export async function obterToken() {
  if (tokenEmMemoria) return tokenEmMemoria;
  tokenEmMemoria = await AsyncStorage.getItem(CHAVE_TOKEN);
  return tokenEmMemoria;
}

/**
 * Requisição genérica à API. Desembrulha { sucesso, dados }.
 * @throws Error com .status (resposta HTTP de erro) ou .semConexao (falha de rede).
 */
export async function requisitar(caminho, opcoes = {}) {
  const [token, base] = await Promise.all([obterToken(), obterUrlServidor()]);
  const cabecalhos = { 'Content-Type': 'application/json', ...(opcoes.headers || {}) };
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 15000);
  let resposta;
  try {
    resposta = await fetch(`${base}/api${caminho}`, {
      ...opcoes,
      headers: cabecalhos,
      body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
      signal: controle.signal,
    });
  } catch (e) {
    const erro = new Error(`Não foi possível conectar ao servidor (${base}).`);
    erro.semConexao = true;
    throw erro;
  } finally {
    clearTimeout(limite);
  }

  let corpo = null;
  try { corpo = await resposta.json(); } catch (_) { /* sem corpo */ }

  if (!resposta.ok) {
    const erro = new Error((corpo && corpo.erro) || 'Erro na requisição.');
    erro.status = resposta.status;
    throw erro;
  }
  return corpo ? corpo.dados : null;
}

export const api = {
  get: (c) => requisitar(c, { method: 'GET' }),
  post: (c, body) => requisitar(c, { method: 'POST', body }),
  put: (c, body) => requisitar(c, { method: 'PUT', body }),
  del: (c) => requisitar(c, { method: 'DELETE' }),
};

// ─── Autenticação ────────────────────────────────────────────
export async function loginApi(email, senha) {
  const dados = await api.post('/auth/login', { email, senha });
  if (dados?.token) await definirToken(dados.token);
  return dados; // { token, usuario }
}

export const euApi = () => api.get('/auth/eu');

export const alterarSenhaApi = (senhaAtual, novaSenha) =>
  api.put('/auth/senha', { senha_atual: senhaAtual, nova_senha: novaSenha });
