import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Switch,
} from 'react-native';
import { Cores, Espaco, corPorPapel } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import { useDados } from '../contextos/ContextoDados';
import { usePreferencias } from '../contextos/ContextoPreferencias';
import { useToast } from '../contextos/ContextoToast';
import Tela from '../componentes/Tela';
import Cartao, { Secao } from '../componentes/Cartao';
import Avatar from '../componentes/Avatar';
import Campo from '../componentes/Campo';
import Botao from '../componentes/Botao';
import ModalFormulario from '../componentes/ModalFormulario';

const NOME_PAPEL = { professor: 'Professor(a)', coordenacao: 'Coordenação', admin: 'Administração' };

const PREFERENCIAS = [
  { chave: 'avancarAposSalvar', titulo: 'Avançar para o próximo aluno', descricao: 'Ao salvar uma nota, abre o próximo aluno ainda sem nota.', apenasProfessor: true },
  { chave: 'obsAuto', titulo: 'Sugerir observação automática', descricao: 'Pré-preenche uma observação humanizada ao lançar a nota.', apenasProfessor: true },
  { chave: 'confirmarSaida', titulo: 'Confirmar antes de sair da conta', descricao: 'Evita sair sem querer.' },
];

export default function TelaPerfil() {
  const { usuario, alterarSenha } = useAutenticacao();
  const { instituicoes } = useDados();
  const { preferencias, definirPreferencia } = usePreferencias();
  const { mostrarToast } = useToast();
  const [senhas, setSenhas] = useState(null);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const cor = corPorPapel(usuario?.papel);
  const escola = instituicoes.find((i) => String(i.id) === String(usuario?.instituicaoId));

  const trocarSenha = async () => {
    if (!senhas.atual || !senhas.nova) { setErro('Preencha a senha atual e a nova.'); return; }
    if (senhas.nova.length < 6) { setErro('A nova senha precisa de pelo menos 6 caracteres.'); return; }
    if (senhas.nova !== senhas.confirmacao) { setErro('A confirmação não confere com a nova senha.'); return; }
    setSalvando(true);
    try {
      await alterarSenha(senhas.atual, senhas.nova);
      setSenhas(null);
      mostrarToast('Senha alterada.');
    } catch (falha) {
      setErro(falha.message || 'Não foi possível alterar a senha.');
    } finally {
      setSalvando(false);
    }
  };

  const definirSenha = (campo) => (valor) => { setSenhas((s) => ({ ...s, [campo]: valor })); setErro(''); };

  return (
    <Tela titulo="Meu perfil" podeVoltar>
      <Cartao style={e.topo}>
        <Avatar nome={usuario?.nome} tamanho={72} cor={cor} />
        <Text style={e.nome}>{usuario?.nome}</Text>
        <Text style={e.info}>{usuario?.email}</Text>
        <Text style={[e.papel, { color: cor }]}>{NOME_PAPEL[usuario?.papel]}{escola ? ` · ${escola.nome}` : ''}</Text>
      </Cartao>

      <Botao titulo="Alterar senha" icone="key-outline" variante="secundario" cor={cor} aoPressionar={() => { setSenhas({ atual: '', nova: '', confirmacao: '' }); setErro(''); }} />

      <Secao titulo="Preferências deste aparelho" />
      <Cartao style={{ paddingVertical: Espaco.sm }}>
        {PREFERENCIAS.filter((p) => !p.apenasProfessor || usuario?.papel === 'professor').map((p, i, lista) => (
          <View key={p.chave} style={[e.preferencia, i < lista.length - 1 && e.divisor]}>
            <View style={{ flex: 1 }}>
              <Text style={e.prefTitulo}>{p.titulo}</Text>
              <Text style={e.prefDescricao}>{p.descricao}</Text>
            </View>
            <Switch
              value={Boolean(preferencias[p.chave])}
              onValueChange={(v) => definirPreferencia(p.chave, v)}
              trackColor={{ true: cor, false: Cores.borda }}
              thumbColor={Cores.branco}
              accessibilityLabel={p.titulo}
            />
          </View>
        ))}
      </Cartao>

      <ModalFormulario
        visivel={Boolean(senhas)}
        aoFechar={() => setSenhas(null)}
        titulo="Alterar senha"
        rodape={(
          <>
            {erro ? <Text style={e.erro}>{erro}</Text> : null}
            <Botao titulo="Salvar nova senha" icone="checkmark" cor={cor} carregando={salvando} aoPressionar={trocarSenha} />
          </>
        )}
      >
        <Campo rotulo="Senha atual" valor={senhas?.atual} aoMudar={definirSenha('atual')} segura autoComplete="password" />
        <Campo rotulo="Nova senha" valor={senhas?.nova} aoMudar={definirSenha('nova')} segura ajuda="Mínimo de 6 caracteres." autoComplete="new-password" />
        <Campo rotulo="Confirme a nova senha" valor={senhas?.confirmacao} aoMudar={definirSenha('confirmacao')} segura autoComplete="new-password" />
      </ModalFormulario>
    </Tela>
  );
}

const e = StyleSheet.create({
  topo: { alignItems: 'center', gap: 4, paddingVertical: Espaco.xl },
  nome: { fontSize: 20, fontWeight: '800', color: Cores.texto, marginTop: Espaco.sm },
  info: { fontSize: 14, color: Cores.textoClaro },
  papel: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  preferencia: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md, paddingVertical: Espaco.md },
  divisor: { borderBottomWidth: 1, borderBottomColor: Cores.bordaSuave },
  prefTitulo: { fontSize: 15, fontWeight: '700', color: Cores.texto },
  prefDescricao: { fontSize: 13, color: Cores.textoClaro, marginTop: 2 },
  erro: { color: Cores.perigo, fontSize: 14, fontWeight: '600', textAlign: 'center', marginBottom: Espaco.sm },
});
