import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Cores, sombra } from '../../estilos/tema';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import CartaoEntidade from '../../componentes/CartaoEntidade';
import EntradaAnimada from '../../componentes/EntradaAnimada';

/**
 * Painel da Coordenação.
 * Mostra estatísticas e atalhos para organizar professores e alunos da
 * própria instituição (instituições são exclusivas da Administração).
 */
export default function TelaPainelCoordenacao() {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const { professores, alunos, turmas, recarregarDados } = useDados();

  const estatisticas = [
    { rotulo: 'Professores', valor: professores.length, icone: 'people-outline', cor: Cores.azul },
    { rotulo: 'Alunos', valor: alunos.length, icone: 'school-outline', cor: Cores.verde },
    { rotulo: 'Turmas', valor: turmas.length, icone: 'easel-outline', cor: Cores.coral },
  ];

  const acoes = [
    { icone: 'person-add-outline', titulo: 'Cadastrar Professor', sub: 'Adicionar novo docente', cor: Cores.azul, rota: '/coordenacao/cadastro-professor' },
    { icone: 'school-outline', titulo: 'Cadastrar Aluno', sub: 'Matricular estudante', cor: Cores.verde, rota: '/coordenacao/cadastro-aluno' },
    { icone: 'easel-outline', titulo: 'Gerenciar Turmas', sub: 'Montar a grade de turmas', cor: Cores.coral, rota: '/coordenacao/cadastro-turma' },
    { icone: 'book-outline', titulo: 'Gerenciar Disciplinas', sub: 'Organizar as disciplinas', cor: Cores.roxo, rota: '/coordenacao/cadastro-disciplina' },
    { icone: 'ribbon-outline', titulo: 'Avaliação e Menções', sub: 'Tipos de avaliação e escala de menções', cor: Cores.amarelo, rota: '/coordenacao/avaliacao-config' },
  ];

  return (
    <LayoutApp titulo="Painel" subtitulo={`Bem-vindo, ${usuario?.nome?.split(' ')[0]}! Organize professores e alunos da sua instituição.`} aoAtualizar={recarregarDados}>
      <View style={e.gradeEstat}>
        {estatisticas.map((s, i) => (
          <EntradaAnimada key={s.rotulo} indice={i} style={e.colEstat}>
            <View style={e.cartaoEstat}>
              <View style={[e.iconeEstat, { backgroundColor: s.cor + '22' }]}>
                <Ionicons name={s.icone} size={18} color={s.cor} />
              </View>
              <Text style={e.valorEstat}>{s.valor}</Text>
              <Text style={e.rotuloEstat}>{s.rotulo}</Text>
            </View>
          </EntradaAnimada>
        ))}
      </View>

      <Text style={e.secaoTitulo}>Ações disponíveis</Text>
      <View style={e.grade}>
        {acoes.map((a, i) => (
          <EntradaAnimada key={a.rota} indice={i} style={e.coluna}>
            <CartaoEntidade
              icone={a.icone}
              titulo={a.titulo}
              subtitulo={a.sub}
              corBorda={a.cor}
              aoPressionar={() => router.navigate(a.rota)}
            />
          </EntradaAnimada>
        ))}
      </View>
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  gradeEstat: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, marginBottom: 22 },
  colEstat: { width: '50%', padding: 5 },
  cartaoEstat: {
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 16, gap: 6,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(2),
  },
  iconeEstat: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  valorEstat: { fontSize: 28, fontWeight: '900', color: Cores.texto },
  rotuloEstat: { fontSize: 12, color: Cores.textoClaro, fontWeight: '600' },
  secaoTitulo: { fontSize: 17, fontWeight: '800', color: Cores.primaria, marginBottom: 12 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  coluna: { width: '50%', padding: 6 },
});
