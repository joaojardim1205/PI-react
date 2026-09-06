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
 * Painel da Administração.
 * Mostra estatísticas de todas as instituições (o backend não restringe
 * o papel ADMIN por instituição) e atalhos para gerenciar instituições e
 * coordenadores, além de acesso direto às telas da Coordenação.
 */
export default function TelaPainelAdmin() {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const { professores, alunos, instituicoes, turmas, recarregarDados } = useDados();

  const estatisticas = [
    { rotulo: 'Instituições', valor: instituicoes.length, icone: 'business-outline', cor: Cores.amarelo },
    { rotulo: 'Professores', valor: professores.length, icone: 'people-outline', cor: Cores.azul },
    { rotulo: 'Alunos', valor: alunos.length, icone: 'school-outline', cor: Cores.verde },
    { rotulo: 'Turmas', valor: turmas.length, icone: 'easel-outline', cor: Cores.coral },
  ];

  const acoes = [
    { icone: 'business-outline', titulo: 'Instituições', sub: 'Cadastrar e gerenciar escolas', cor: Cores.amarelo, rota: '/admin/cadastro-instituicao' },
    { icone: 'shield-checkmark-outline', titulo: 'Coordenadores', sub: 'Cadastrar e gerenciar coordenações', cor: Cores.roxo, rota: '/admin/cadastro-coordenador' },
    { icone: 'person-add-outline', titulo: 'Professores', sub: 'Área de Coordenação', cor: Cores.azul, rota: '/coordenacao/cadastro-professor' },
    { icone: 'school-outline', titulo: 'Alunos', sub: 'Área de Coordenação', cor: Cores.verde, rota: '/coordenacao/cadastro-aluno' },
  ];

  return (
    <LayoutApp titulo="Painel" subtitulo={`Bem-vindo, ${usuario?.nome?.split(' ')[0]}! Gerencie todo o sistema.`} aoAtualizar={recarregarDados}>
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
