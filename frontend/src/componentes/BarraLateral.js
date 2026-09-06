import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Cores, corPorPapel, Pontos } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import PopupConfirmacao from './PopupConfirmacao';

const CHAVE_PREFERENCIAS = 'easyclass:preferencias';

const ICONES_POR_PAPEL = {
  admin: [
    { icone: 'home-outline', rota: '/admin/painel' },
    { icone: 'business-outline', rota: '/admin/cadastro-instituicao' },
    { icone: 'shield-checkmark-outline', rota: '/admin/cadastro-coordenador' },
    { icone: 'people-outline', rota: '/coordenacao/cadastro-professor' },
    { icone: 'school-outline', rota: '/coordenacao/cadastro-aluno' },
    { icone: 'easel-outline', rota: '/coordenacao/cadastro-turma' },
    { icone: 'book-outline', rota: '/coordenacao/cadastro-disciplina' },
    { icone: 'ribbon-outline', rota: '/coordenacao/avaliacao-config' },
  ],
  coordenacao: [
    { icone: 'home-outline', rota: '/coordenacao/painel' },
    { icone: 'people-outline', rota: '/coordenacao/cadastro-professor' },
    { icone: 'school-outline', rota: '/coordenacao/cadastro-aluno' },
    { icone: 'easel-outline', rota: '/coordenacao/cadastro-turma' },
    { icone: 'book-outline', rota: '/coordenacao/cadastro-disciplina' },
    { icone: 'ribbon-outline', rota: '/coordenacao/avaliacao-config' },
  ],
  professor: [
    { icone: 'home-outline', rota: '/professor/inicio' },
    { icone: 'document-text-outline', rota: '/professor/lista-avaliacoes' },
    { icone: 'people-outline', rota: '/professor/alunos' },
    { icone: 'person-circle-outline', rota: '/professor/outros-professores' },
    { icone: 'time-outline', rota: '/professor/historico' },
  ],
};

/**
 * Barra lateral vertical de ícones (estilo do protótipo).
 * Muda de cor e de atalhos conforme o papel do usuário
 * (professor, coordenação ou administração) e destaca o item ativo.
 */
export default function BarraLateral() {
  const router = useRouter();
  const pathname = usePathname();
  const { usuario, sair } = useAutenticacao();
  const { width } = useWindowDimensions();
  const [popupSair, setPopupSair] = useState(false);
  const [confirmarSaida, setConfirmarSaida] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE_PREFERENCIAS)
      .then((salvas) => {
        const prefs = salvas ? JSON.parse(salvas) : {};
        setConfirmarSaida(prefs.confirmarSaida === undefined ? true : prefs.confirmarSaida);
      })
      .catch(() => {});
  }, []);

  const compacto = width < Pontos.movel;
  const papel = usuario?.papel || 'professor';
  const corFundo = corPorPapel(papel);
  const iconesTopo = ICONES_POR_PAPEL[papel] || ICONES_POR_PAPEL.professor;

  const iconesBase = [
    { icone: 'person-outline', rota: '/perfil' },
  ];
  if (papel === 'professor') iconesBase.unshift({ icone: 'settings-outline', rota: '/professor/configuracoes' });

  const irPara = (rota) => router.navigate(rota);

  const confirmarSair = async () => {
    setPopupSair(false);
    await sair();
  };

  const pedirSair = () => {
    if (confirmarSaida) setPopupSair(true);
    else sair();
  };

  const renderItem = (item, i) => {
    const ativo = pathname === item.rota || pathname?.startsWith(`${item.rota}/`);
    return (
      <TouchableOpacity
        key={`${item.rota}-${i}`}
        style={[e.iconeBotao, ativo && e.iconeAtivo]}
        onPress={() => irPara(item.rota)}
        activeOpacity={0.7}
      >
        <Ionicons name={item.icone} size={21} color="white" />
      </TouchableOpacity>
    );
  };

  if (compacto) {
    const iconesInferior = [...iconesTopo, { icone: 'person-outline', rota: '/perfil' }];
    return (
      <View style={[e.barraInferior, { backgroundColor: corFundo }]}>
        {iconesInferior.map(renderItem)}
      </View>
    );
  }

  return (
    <View style={[e.barra, { backgroundColor: corFundo }]}>
      <View style={e.grupo}>
        {iconesTopo.map(renderItem)}
      </View>

      <View style={e.grupo}>
        {iconesBase.map(renderItem)}
        <TouchableOpacity style={e.iconeBotao} onPress={pedirSair} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={21} color="white" />
        </TouchableOpacity>
      </View>

      <PopupConfirmacao
        visivel={popupSair}
        mensagem="Quer mesmo sair?"
        aoConfirmar={confirmarSair}
        aoCancelar={() => setPopupSair(false)}
      />
    </View>
  );
}

const e = StyleSheet.create({
  barra: {
    width: 58,
    paddingVertical: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barraInferior: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: 8,
    width: '100%',
  },
  grupo: { alignItems: 'center', gap: 4 },
  iconeBotao: {
    width: 42, height: 42, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  iconeAtivo: { backgroundColor: 'rgba(255,255,255,0.18)' },
});
