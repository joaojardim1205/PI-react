import React, {
  createContext, useContext, useState, useEffect, useCallback, useMemo,
} from 'react';
import {
  loginApi, euApi, definirToken, obterToken, alterarSenhaApi,
} from '../servicos/api';

const ContextoAutenticacao = createContext(null);

// Papel do backend → área do app. Este é o único lugar que decide para onde cada perfil vai.
function papelDoBackend(role) {
  if (role === 'PROFESSOR') return 'professor';
  if (role === 'COORDENADOR') return 'coordenacao';
  return 'admin';
}

function normalizarUsuario(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    papel: papelDoBackend(usuario.role),
    role: usuario.role,
    instituicaoId: usuario.instituicaoId ?? usuario.instituicao_id ?? null,
  };
}

export function ProvedorAutenticacao({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // Restaura a sessão salva validando o token no servidor.
  useEffect(() => {
    (async () => {
      try {
        if (!(await obterToken())) return;
        setUsuario(normalizarUsuario(await euApi()));
      } catch (erro) {
        // Sem conexão: mantém o token para tentar de novo; token inválido: descarta.
        if (!erro.semConexao) await definirToken(null);
      } finally {
        setCarregando(false);
      }
    })();
  }, []);

  // Devolve o usuário ou null para credenciais inválidas; outros erros são lançados.
  const entrar = useCallback(async (email, senha) => {
    try {
      const resposta = await loginApi(String(email || '').trim().toLowerCase(), senha);
      const dados = normalizarUsuario(resposta.usuario);
      setUsuario(dados);
      return dados;
    } catch (erro) {
      if (erro.status === 401 || erro.status === 400) return null;
      throw erro;
    }
  }, []);

  const sair = useCallback(async () => {
    setUsuario(null);
    await definirToken(null);
  }, []);

  const alterarSenha = useCallback((senhaAtual, novaSenha) => alterarSenhaApi(senhaAtual, novaSenha), []);

  const valor = useMemo(
    () => ({ usuario, carregando, entrar, sair, alterarSenha }),
    [usuario, carregando, entrar, sair, alterarSenha]
  );

  return <ContextoAutenticacao.Provider value={valor}>{children}</ContextoAutenticacao.Provider>;
}

export function useAutenticacao() {
  const contexto = useContext(ContextoAutenticacao);
  if (!contexto) throw new Error('useAutenticacao deve ser usado dentro de ProvedorAutenticacao');
  return contexto;
}
