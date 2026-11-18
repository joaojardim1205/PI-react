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
import { FUNCOES } from '../util/funcoes';

const NOME_PAPEL = { professor: 'Professor(a)', coordenacao: 'Coordenação', admin: 'Administração' };

// Itens de menu por área (mesmos nomes, ícones e cores dos atalhos dos painéis).
function itensDoMenu(papel, dados) {
  const item = (funcao, subtitulo) => ({ ...funcao, icone: `${funcao.icone}-outline`, subtitulo });
  const escala = `${dados.tiposAvaliacao.length} tipos · menções ${dados.mencoes.map((m) => m.codigo).join(', ') || 'não definidas'}`;
  const exportar = item(FUNCOES.exportar, 'Boletins, notas, chamada... em PDF, planilha ou JSON');

  if (papel === 'professor') {
    return [
      item(FUNCOES.reguaProfessor, escala),
      item(FUNCOES.colegas, 'Professores da escola e suas turmas'),
      exportar,
    ];
  }
  const gestao = [
    item(FUNCOES.disciplinas, `${dados.disciplinas.length} cadastrada(s)`),
    item(FUNCOES.reguaEscola, escala),
    exportar,
  ];
  if (papel === 'admin') {
    return [
      item(FUNCOES.painelEscola, 'Alertas, boletins e desempenho das turmas'),
      item(FUNCOES.turmas, `${dados.turmas.filter((t) => t.ativa).length} ativas`),
      item(FUNCOES.alunos, `${dados.alunos.length} na rede`),
      item(FUNCOES.professores, `${dados.professores.length} na rede`),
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

      <Secao titulo={{ professor: 'Ferramentas', coordenacao: 'Gestão da escola', admin: 'Funções da coordenação' }[usuario?.papel] || 'Ferramentas'} />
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
});
