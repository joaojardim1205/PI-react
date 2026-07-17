// =====================================================
// Cliente HTTP para a API do Easy Class (backend MySQL).
//
// A URL base pode ser configurada por variavel de ambiente do Expo
// (EXPO_PUBLIC_API_URL). Caso nao definida, usa localhost:3333.
//
// Observacao: em emulador Android use 10.0.2.2; em dispositivo fisico
// use o IP da sua maquina na rede local.
// =====================================================
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const URL_PADRAO = Platform.OS === 'android' ? 'http://10.0.2.2:3333' : 'http://localhost:3333';
const URL_BASE =
  (typeof process !== 'undefined' && process.env && process.env.EXPO_PUBLIC_API_URL) ||
  URL_PADRAO;

const CHAVE_TOKEN = 'easyclass:token';

let tokenEmMemoria = null;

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
 * Requisicao generica a API.
 * @throws Error com .status quando a resposta nao for ok.
 */
export async function requisitar(caminho, opcoes = {}) {
  const token = await obterToken();
  const cabecalhos = {
    'Content-Type': 'application/json',
    ...(opcoes.headers || {}),
  };
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${URL_BASE}/api${caminho}`, {
      ...opcoes,
      headers: cabecalhos,
      body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
    });
  } catch (e) {
    const erro = new Error('Nao foi possivel conectar ao servidor.');
    erro.semConexao = true;
    throw erro;
  }

  let corpo = null;
  try { corpo = await resposta.json(); } catch (_) { /* sem corpo */ }

  if (!resposta.ok) {
    const erro = new Error((corpo && corpo.erro) || 'Erro na requisicao.');
    erro.status = resposta.status;
    throw erro;
  }
  return corpo ? corpo.dados : null;
}

// Atalhos
export const api = {
  get: (c) => requisitar(c, { method: 'GET' }),
  post: (c, body) => requisitar(c, { method: 'POST', body }),
  put: (c, body) => requisitar(c, { method: 'PUT', body }),
  del: (c) => requisitar(c, { method: 'DELETE' }),
  urlBase: URL_BASE,
};

// ─── Endpoints de autenticacao ────────────────────────────────
export async function loginApi(email, senha) {
  const dados = await api.post('/auth/login', { email, senha });
  if (dados?.token) await definirToken(dados.token);
  return dados; // { token, usuario }
}

export async function euApi() {
  return api.get('/auth/eu');
}
