import React from 'react';
import { useDados } from '../../contextos/ContextoDados';
import TelaCadastro from '../../componentes/TelaCadastro';
import { idsIguais } from '../../util/ids';

export default function TelaCadastroInstituicao() {
  const {
    instituicoes, turmas, alunos, adicionarInstituicao, atualizarInstituicao, removerInstituicao,
  } = useDados();

  return (
    <TelaCadastro
      titulo="Escolas"
      nomeItem="Escola"
      icone="business-outline"
      itens={instituicoes}
      buscarEm={(i) => [i.nome, i.endereco, i.email]}
      linha={(i) => ({
        titulo: i.nome,
        subtitulo: i.endereco || 'Endereço não informado',
        detalhe: `${turmas.filter((t) => t.ativa && idsIguais(t.instituicaoId, i.id)).length} turma(s) · ${alunos.filter((a) => idsIguais(a.instituicaoId, i.id)).length} aluno(s)`,
        icone: 'business-outline',
        cor: i.cor,
      })}
      campos={[
        { nome: 'nome', rotulo: 'Nome', obrigatorio: true, placeholder: 'Nome da escola' },
        { nome: 'endereco', rotulo: 'Endereço', placeholder: 'Rua, número, cidade' },
        { nome: 'telefone', rotulo: 'Telefone', tipo: 'telefone' },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email' },
        { nome: 'cor', rotulo: 'Cor de identificação', tipo: 'cor' },
      ]}
      formVazio={() => ({ nome: '', endereco: '', telefone: '', email: '', cor: '#2B4A49' })}
      paraFormulario={(i) => ({ ...i })}
      salvar={(form, item) => (item ? atualizarInstituicao(item.id, form) : adicionarInstituicao(form))}
      remover={(item) => removerInstituicao(item.id)}
      textoRemover="Excluir"
      mensagemRemover={() => 'Só é possível excluir escolas sem usuários vinculados. Turmas, alunos e notas da escola serão apagados.'}
    />
  );
}
