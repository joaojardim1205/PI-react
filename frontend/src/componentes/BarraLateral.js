import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { Cores } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import PopupConfirmacao from './PopupConfirmacao';

/**
 * Barra lateral vertical de ícones (estilo do protótipo).
 * Muda de cor conforme o papel do usuário (professor x coordenador)
 * e destaca o item ativo.
 */
export default function BarraLateral() {
  const router = useRouter();
  const pathname = usePathname();
  const { usuario, sair } = useAutenticacao();
  const [popupSair, setPopupSair] = useState(false);

  const ehAdmin = usuario?.papel === 'admin';
  const corFundo = ehAdmin ? Cores.sidebarAdmin : Cores.sidebarProfessor;

  const iconesTopo = ehAdmin
    ? [
        { icone: 'home-outline', rota: '/admin/painel' },
        { icone: 'people-outline', rota: '/admin/cadastro-professor' },
        { icone: 'school-outline', rota: '/admin/cadastro-aluno' },
        { icone: 'business-outline', rota: '/admin/cadastro-instituicao' },
      ]
    : [
        { icone: 'home-outline', rota: '/professor/inicio' },
        { icone: 'document-text-outline', rota: '/professor/lista-avaliacoes' },
        { icone: 'people-outline', rota: '/professor/alunos' },
        { icone: 'person-circle-outline', rota: '/professor/outros-professores' },
        { icone: 'time-outline', rota: '/professor/historico' },
      ];

  const iconesBase = [
    { icone: 'person-outline', rota: '/perfil' },
  ];
  if (!ehAdmin) iconesBase.unshift({ icone: 'settings-outline', rota: '/professor/configuracoes' });

  const irPara = (rota) => router.navigate(rota);

  const confirmarSair = async () => {
    setPopupSair(false);
    await sair();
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
