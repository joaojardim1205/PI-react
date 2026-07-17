import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useNavigationState } from '@react-navigation/native';
import { Cores } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import PopupConfirmacao from './PopupConfirmacao';

/**
 * Barra lateral vertical de ícones (estilo do protótipo).
 * Muda de cor conforme o papel do usuário (professor x coordenador)
 * e destaca o item ativo.
 */
export default function BarraLateral() {
  const navegacao = useNavigation();
  const { usuario, sair } = useAutenticacao();
  const [popupSair, setPopupSair] = useState(false);

  const rotaAtual = useNavigationState((estado) => {
    try { return estado?.routes?.[estado.index]?.name; } catch { return null; }
  });

  const ehAdmin = usuario?.papel === 'admin';
  const corFundo = ehAdmin ? Cores.sidebarAdmin : Cores.sidebarProfessor;

  const iconesTopo = ehAdmin
    ? [
        { icone: 'home-outline', rota: 'PainelAdmin' },
        { icone: 'people-outline', rota: 'CadastroProfessor' },
        { icone: 'school-outline', rota: 'CadastroAluno' },
        { icone: 'business-outline', rota: 'CadastroInstituicao' },
      ]
    : [
        { icone: 'home-outline', rota: 'InicioProfessor' },
        { icone: 'document-text-outline', rota: 'ListaAvaliacoes' },
        { icone: 'people-outline', rota: 'AlunosProfessor' },
        { icone: 'person-circle-outline', rota: 'OutrosProfessores' },
        { icone: 'time-outline', rota: 'Historico' },
      ];

  const iconesBase = [
    { icone: 'person-outline', rota: 'Perfil' },
  ];
  if (!ehAdmin) iconesBase.unshift({ icone: 'settings-outline', rota: 'Configuracoes' });

  const irPara = (rota) => navegacao.navigate(rota);

  const confirmarSair = async () => {
    setPopupSair(false);
    await sair();
  };

  const renderItem = (item, i) => {
    const ativo = rotaAtual === item.rota;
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

  return (
    <View style={[e.barra, { backgroundColor: corFundo }]}>
      <View style={e.grupo}>
        {iconesTopo.map(renderItem)}
      </View>

      <View style={e.grupo}>
        {iconesBase.map(renderItem)}
        <TouchableOpacity style={e.iconeBotao} onPress={() => setPopupSair(true)} activeOpacity={0.7}>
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
  grupo: { alignItems: 'center', gap: 4 },
  iconeBotao: {
    width: 42, height: 42, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  iconeAtivo: { backgroundColor: 'rgba(255,255,255,0.18)' },
});
