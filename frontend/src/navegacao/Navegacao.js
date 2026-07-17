import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Cores } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';

// Telas públicas
import TelaLogin from '../telas/TelaLogin';

// Telas compartilhadas
import TelaPerfil from '../telas/TelaPerfil';

// Telas do professor
import TelaInicioProfessor from '../telas/professor/TelaInicioProfessor';
import TelaInstituicao from '../telas/professor/TelaInstituicao';
import TelaTurma from '../telas/professor/TelaTurma';
import TelaNotasAvaliacao from '../telas/professor/TelaNotasAvaliacao';
import TelaResultadoAluno from '../telas/professor/TelaResultadoAluno';
import TelaListaAvaliacoes from '../telas/professor/TelaListaAvaliacoes';
import TelaHistorico from '../telas/professor/TelaHistorico';
import TelaTiposAvaliacao from '../telas/professor/TelaTiposAvaliacao';
import TelaAlunosProfessor from '../telas/professor/TelaAlunosProfessor';
import TelaPerfilAluno from '../telas/professor/TelaPerfilAluno';
import TelaOutrosProfessores from '../telas/professor/TelaOutrosProfessores';
import TelaConfiguracoes from '../telas/professor/TelaConfiguracoes';

// Telas do coordenador
import TelaPainelAdmin from '../telas/admin/TelaPainelAdmin';
import TelaCadastroProfessor from '../telas/admin/TelaCadastroProfessor';
import TelaCadastroAluno from '../telas/admin/TelaCadastroAluno';
import TelaCadastroInstituicao from '../telas/admin/TelaCadastroInstituicao';

const Pilha = createNativeStackNavigator();

const opcoes = { headerShown: false, animation: 'slide_from_right' };

export default function Navegacao() {
  const { usuario, carregando } = useAutenticacao();

  if (carregando) {
    return (
      <View style={e.carregando}>
        <ActivityIndicator size="large" color={Cores.primaria} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Pilha.Navigator screenOptions={opcoes}>
        {!usuario ? (
          // ─── ROTAS PÚBLICAS ───────────────────────────────
          <Pilha.Screen name="Login" component={TelaLogin} />
        ) : usuario.papel === 'admin' ? (
          // ─── ROTAS DO COORDENADOR ─────────────────────────
          <>
            <Pilha.Screen name="PainelAdmin" component={TelaPainelAdmin} />
            <Pilha.Screen name="CadastroProfessor" component={TelaCadastroProfessor} />
            <Pilha.Screen name="CadastroAluno" component={TelaCadastroAluno} />
            <Pilha.Screen name="CadastroInstituicao" component={TelaCadastroInstituicao} />
            <Pilha.Screen name="Perfil" component={TelaPerfil} />
          </>
        ) : (
          // ─── ROTAS DO PROFESSOR ───────────────────────────
          <>
            <Pilha.Screen name="InicioProfessor" component={TelaInicioProfessor} />
            <Pilha.Screen name="Instituicao" component={TelaInstituicao} />
            <Pilha.Screen name="Turma" component={TelaTurma} />
            <Pilha.Screen name="NotasAvaliacao" component={TelaNotasAvaliacao} />
            <Pilha.Screen name="ResultadoAluno" component={TelaResultadoAluno} />
            <Pilha.Screen name="ListaAvaliacoes" component={TelaListaAvaliacoes} />
            <Pilha.Screen name="TiposAvaliacao" component={TelaTiposAvaliacao} />
            <Pilha.Screen name="AlunosProfessor" component={TelaAlunosProfessor} />
            <Pilha.Screen name="PerfilAluno" component={TelaPerfilAluno} />
            <Pilha.Screen name="OutrosProfessores" component={TelaOutrosProfessores} />
            <Pilha.Screen name="Historico" component={TelaHistorico} />
            <Pilha.Screen name="Configuracoes" component={TelaConfiguracoes} />
            <Pilha.Screen name="Perfil" component={TelaPerfil} />
          </>
        )}
      </Pilha.Navigator>
    </NavigationContainer>
  );
}

const e = StyleSheet.create({
  carregando: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Cores.fundo },
});
