import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loginApi, euApi, definirToken, obterToken,
} from '../servicos/api';

const ContextoAutenticacao = createContext(null);
const CHAVE_ARMAZENAMENTO = 'easyclass:usuario';

function papelDoBackend(role) {
  if (role === 'PROFESSOR') return 'professor';
  if (role === 'COORDENADOR') return 'coordenacao';
  return 'admin';
}

function normalizarUsuario(usuario) {
  const instituicaoId = usuario.instituicaoId ?? usuario.instituicao_id ?? null;
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    usuario: usuario.email,
    papel: papelDoBackend(usuario.role),
    role: usuario.role,
    disciplina: usuario.disciplina || '',
    instituicaoId,
    instituicoes: instituicaoId ? [instituicaoId] : [],
    online: true,
  };
}

export function ProvedorAutenticacao({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await obterToken();
        if (!token) return;
        const atual = await euApi();
        const dados = normalizarUsuario(atual);
        setUsuario(dados);
        await AsyncStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(dados));
      } catch (erro) {
        await definirToken(null);
        await AsyncStorage.removeItem(CHAVE_ARMAZENAMENTO);
      } finally {
        setCarregando(false);
      }
    })();
  }, []);

  const entrar = async (identificador, senha) => {
    try {
      const resposta = await loginApi(String(identificador || '').trim().toLowerCase(), senha);
      if (!resposta?.usuario) return null;
      const dados = normalizarUsuario(resposta.usuario);
      setUsuario(dados);
      await AsyncStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(dados));
      return dados;
    } catch (erro) {
      if (erro.status === 401 || erro.status === 400) return null;
      throw erro;
    }
  };

  const sair = async () => {
    setUsuario(null);
    await AsyncStorage.removeItem(CHAVE_ARMAZENAMENTO);
    await definirToken(null);
  };

  const obterIniciais = () => {
    if (!usuario?.nome) return '?';
    const partes = usuario.nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
    return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <ContextoAutenticacao.Provider value={{ usuario, entrar, sair, carregando, obterIniciais }}>
      {children}
    </ContextoAutenticacao.Provider>
  );
}

export function useAutenticacao() {
  const contexto = useContext(ContextoAutenticacao);
  if (!contexto) throw new Error('useAutenticacao deve ser usado dentro de ProvedorAutenticacao');
  return contexto;
}
