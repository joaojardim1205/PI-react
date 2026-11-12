import React, {
  createContext, useContext, useState, useEffect, useCallback, useMemo,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ContextoPreferencias = createContext(null);
const CHAVE = 'easyclass:preferencias';

// Preferências do aparelho (não vão para o servidor).
const PREFERENCIAS_PADRAO = {
  obsAuto: true,         // pré-preenche a observação humanizada ao lançar nota
  confirmarSaida: true,  // pede confirmação ao sair da conta
  avancarAposSalvar: true, // ao salvar a nota, abre o próximo aluno sem nota
};

export function ProvedorPreferencias({ children }) {
  const [preferencias, setPreferencias] = useState(PREFERENCIAS_PADRAO);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((salvas) => { if (salvas) setPreferencias({ ...PREFERENCIAS_PADRAO, ...JSON.parse(salvas) }); })
      .catch(() => {});
  }, []);

  const definirPreferencia = useCallback((chave, valor) => {
    setPreferencias((atuais) => {
      const novas = { ...atuais, [chave]: valor };
      AsyncStorage.setItem(CHAVE, JSON.stringify(novas)).catch(() => {});
      return novas;
    });
  }, []);

  const valor = useMemo(() => ({ preferencias, definirPreferencia }), [preferencias, definirPreferencia]);
  return <ContextoPreferencias.Provider value={valor}>{children}</ContextoPreferencias.Provider>;
}

export function usePreferencias() {
  const contexto = useContext(ContextoPreferencias);
  if (!contexto) throw new Error('usePreferencias deve ser usado dentro de ProvedorPreferencias');
  return contexto;
}
