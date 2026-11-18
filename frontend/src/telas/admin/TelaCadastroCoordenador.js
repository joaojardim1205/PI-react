import React from 'react';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import TelaCadastro, { campoEscola } from '../../componentes/TelaCadastro';
import { idsIguais } from '../../util/ids';

export default function TelaCadastroCoordenador() {
  const { usuario } = useAutenticacao();
  const {
    coordenadores, instituicoes, adicionarUsuario, atualizarUsuario, removerUsuario,
  } = useDados();

  return (
    <TelaCadastro
      titulo="Coordenadores"
      nomeItem="Coordenador"
      icone="shield-checkmark-outline"
      itens={coordenadores}
      buscarEm={(c) => [c.nome, c.email, instituicoes.find((i) => idsIguais(i.id, c.instituicaoId))?.nome]}
      linha={(c) => {
        const escola = instituicoes.find((i) => idsIguais(i.id, c.instituicaoId));
        return { titulo: c.nome, subtitulo: escola?.nome || 'Sem escola', detalhe: c.email, cor: escola?.cor };
      }}
      campos={(form) => [
        { nome: 'nome', rotulo: 'Nome completo', obrigatorio: true },
        { nome: 'email', rotulo: 'E-mail (login)', tipo: 'email', obrigatorio: true },
        {
          nome: 'senha',
          rotulo: form.id ? 'Redefinir senha' : 'Senha inicial',
          tipo: 'senha',
          ajuda: form.id ? 'Deixe em branco para manter a senha atual.' : 'Se ficar em branco, a senha será 123456.',
        },
        campoEscola(usuario, instituicoes),
      ]}
      formVazio={() => ({ nome: '', email: '', senha: '', instituicaoId: instituicoes[0]?.id })}
      paraFormulario={(c) => ({ ...c, senha: '' })}
      salvar={(form, item) => (item ? atualizarUsuario('COORDENADOR', item.id, form) : adicionarUsuario('COORDENADOR', form))}
      remover={(item) => removerUsuario('COORDENADOR', item.id)}
      textoRemover="Desativar"
      mensagemRemover={(c) => `${c.nome} perde o acesso ao app.`}
    />
  );
}
