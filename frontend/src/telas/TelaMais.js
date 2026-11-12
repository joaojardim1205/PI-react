import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Cores, Espaco, corPorPapel } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import { useDados } from '../contextos/ContextoDados';
import { usePreferencias } from '../contextos/ContextoPreferencias';
import Tela from '../componentes/Tela';
import Cartao, { Secao } from '../componentes/Cartao';
import Avatar from '../componentes/Avatar';
import LinhaLista from '../componentes/LinhaLista';
import PopupConfirmacao from '../componentes/PopupConfirmacao';

const NOME_PAPEL = { professor: 'Professor(a)', coordenacao: 'Coordenação', admin: 'Administração' };

// Itens de menu por área. Cada item: { titulo, subtitulo, icone, cor, rota }.
function itensDoMenu(papel, dados) {
  const configAvaliacao = {
    titulo: 'Tipos de avaliação e menções',
    subtitulo: `${dados.tiposAvaliacao.length} tipos · escala ${dados.mencoes.map((m) => m.codigo).join(', ') || 'vazia'}`,
    icone: 'ribbon-outline',
    cor: Cores.roxo,
  };
  const exportar = {
    titulo: 'Exportar dados', subtitulo: 'Boletins, notas, chamada... em PDF, planilha ou JSON', icone: 'share-outline', cor: Cores.azul, rota: '/exportar',
  };
  if (papel === 'professor') {
    return [
      { ...configAvaliacao, rota: '/professor/tipos-avaliacao' },
      { titulo: 'Colegas', subtitulo: 'Professores da escola e suas turmas', icone: 'person-outline', cor: Cores.laranja, rota: '/professor/colegas' },
      exportar,
    ];
  }
  const gestao = [
    { titulo: 'Disciplinas', subtitulo: `${dados.disciplinas.length} cadastrada(s)`, icone: 'book-outline', cor: Cores.verde, rota: '/coordenacao/disciplinas' },
    { ...configAvaliacao, rota: '/coordenacao/avaliacao-config' },
    exportar,
  ];
  if (papel === 'admin') {
    return [
      { titulo: 'Professores', subtitulo: `${dados.professores.length} na rede`, icone: 'people-outline', cor: Cores.primaria, rota: '/coordenacao/professores' },
      { titulo: 'Alunos', subtitulo: `${dados.alunos.length} na rede`, icone: 'school-outline', cor: Cores.azul, rota: '/coordenacao/alunos' },
      { titulo: 'Turmas', subtitulo: `${dados.turmas.filter((t) => t.ativa).length} ativas`, icone: 'easel-outline', cor: Cores.laranja, rota: '/coordenacao/turmas' },
      ...gestao,
    ];
  }
  return gestao;
}

export default function TelaMais() {
  const router = useRouter();
  const { usuario, sair } = useAutenticacao();
  const { preferencias } = usePreferencias();
  const dados = useDados();
  const [confirmarSair, setConfirmarSair] = useState(false);
  const cor = corPorPapel(usuario?.papel);
  const escola = dados.instituicoes.find((i) => String(i.id) === String(usuario?.instituicaoId));

  return (
    <Tela titulo="Mais">
      <Cartao style={e.perfil} aoPressionar={() => router.navigate('/perfil')} acessivel="Meu perfil">
        <Avatar nome={usuario?.nome} tamanho={56} cor={cor} />
        <View style={{ flex: 1 }}>
          <Text style={e.nome}>{usuario?.nome}</Text>
          <Text style={e.info}>{NOME_PAPEL[usuario?.papel]}{escola && usuario?.papel !== 'admin' ? ` · ${escola.nome}` : ''}</Text>
          <Text style={[e.link, { color: cor }]}>Perfil, senha e preferências</Text>
        </View>
      </Cartao>

      <Secao titulo={usuario?.papel === 'professor' ? 'Ferramentas' : 'Gestão'} />
      {itensDoMenu(usuario?.papel, dados).map((item) => (
        <LinhaLista key={item.rota} {...item} aoPressionar={() => router.navigate(item.rota)} />
      ))}

      <Secao titulo="Conta" />
      <LinhaLista
        titulo="Sair"
        subtitulo={usuario?.email}
        icone="log-out-outline"
        cor={Cores.perigo}
        aoPressionar={() => (preferencias.confirmarSaida ? setConfirmarSair(true) : sair())}
        mostrarSeta={false}
      />
      <Text style={e.versao}>Easy Class · versão 2.0</Text>

      <PopupConfirmacao
        visivel={confirmarSair}
        titulo="Sair da conta?"
        mensagem="Você precisará entrar de novo com e-mail e senha."
        textoConfirmar="Sair"
        perigo
        aoCancelar={() => setConfirmarSair(false)}
        aoConfirmar={() => { setConfirmarSair(false); sair(); }}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  perfil: { flexDirection: 'row', alignItems: 'center', gap: Espaco.lg },
  nome: { fontSize: 18, fontWeight: '800', color: Cores.texto },
  info: { fontSize: 13, color: Cores.textoClaro, marginTop: 2 },
  link: { fontSize: 13, fontWeight: '700', marginTop: 6 },
  versao: { fontSize: 12, color: Cores.textoFraco, textAlign: 'center', marginTop: Espaco.md },
});
