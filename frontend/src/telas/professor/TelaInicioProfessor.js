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
 * Início do Professor.
 * Lista as instituições vinculadas (somente leitura — o cadastro de
 * instituições é feito pela Coordenação) + atalhos rápidos.
 */
export default function TelaInicioProfessor() {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const { instituicoes, buscarTurmasPorInstituicao, recarregarDados } = useDados();

  const minhasInstituicoes = (usuario?.instituicoes || [])
    .map(id => instituicoes.find(i => i.id === id))
    .filter(Boolean);

  const atalhos = [
    { icone: 'document-text-outline', titulo: 'Avaliações', sub: 'Ver todas', cor: Cores.azul, rota: '/professor/lista-avaliacoes' },
    { icone: 'options-outline', titulo: 'Tipos', sub: 'Personalizar avaliações', cor: Cores.roxo, rota: '/professor/tipos-avaliacao' },
    { icone: 'people-outline', titulo: 'Alunos', sub: 'Meus estudantes', cor: Cores.verde, rota: '/professor/alunos' },
    { icone: 'person-circle-outline', titulo: 'Professores', sub: 'Outros docentes', cor: Cores.laranja, rota: '/professor/outros-professores' },
  ];

  return (
    <LayoutApp
      titulo={`Olá, ${usuario?.nome?.split(' ')[0]} 👋`}
      subtitulo="Selecione uma instituição para ver as turmas."
      aoAtualizar={recarregarDados}
    >
      {/* ATALHOS RÁPIDOS */}
      <Text style={e.secao}>Acesso rápido</Text>
      <View style={e.gradeAtalhos}>
        {atalhos.map((a, i) => (
          <EntradaAnimada key={a.rota} indice={i} style={e.colAtalho}>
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

      {/* INSTITUIÇÕES */}
      <Text style={[e.secao, { marginTop: 24 }]}>Minhas instituições</Text>
      {minhasInstituicoes.length === 0 ? (
        <View style={e.vazio}>
          <Ionicons name="business-outline" size={44} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>
            Você ainda não está vinculado a nenhuma instituição.{'\n'}
            Fale com a Coordenação para ser adicionado.
          </Text>
        </View>
      ) : (
        <View style={e.grade}>
          {minhasInstituicoes.map((inst, i) => {
            const qtd = buscarTurmasPorInstituicao(inst.id).length;
            return (
              <EntradaAnimada key={inst.id} indice={i} style={e.coluna}>
                <CartaoEntidade
                  icone="business-outline"
                  titulo={inst.nome}
                  subtitulo={inst.endereco || 'Instituição de ensino'}
                  corBorda={inst.cor}
                  emblema={qtd}
                  aoPressionar={() => router.navigate(`/professor/instituicao/${inst.id}`)}
                />
              </EntradaAnimada>
            );
          })}
        </View>
      )}
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  secao: { fontSize: 15, fontWeight: '800', color: Cores.primaria, marginBottom: 12 },
  gradeAtalhos: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  colAtalho: { width: '50%', padding: 6 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  coluna: { width: '50%', padding: 6 },
  vazio: {
    alignItems: 'center', justifyContent: 'center', paddingVertical: 36,
    backgroundColor: Cores.fundo, borderRadius: 16, borderWidth: 1, borderColor: Cores.bordaSuave,
  },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 13, textAlign: 'center', lineHeight: 19 },
});
