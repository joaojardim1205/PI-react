import React from 'react';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import TelaCadastro, { campoEscola } from '../../componentes/TelaCadastro';
import { idsIguais } from '../../util/ids';

export default function TelaCadastroProfessor() {
  const { usuario } = useAutenticacao();
  const {
    professores, turmas, instituicoes, adicionarUsuario, atualizarUsuario, removerUsuario,
  } = useDados();

  return (
    <TelaCadastro
      titulo="Professores"
      nomeItem="Professor"
      icone="people-outline"
      itens={professores}
      buscarEm={(p) => [p.nome, p.email, p.disciplina]}
      linha={(p) => {
        const turmasDele = turmas.filter((t) => t.ativa && idsIguais(t.professorId, p.id)).map((t) => t.nome);
        return {
          titulo: p.nome,
          subtitulo: [p.disciplina, p.email].filter(Boolean).join(' · '),
          detalhe: turmasDele.length ? `Turmas: ${turmasDele.join(', ')}` : 'Sem turmas atribuídas',
        };
      }}
      campos={(form) => [
        { nome: 'nome', rotulo: 'Nome completo', obrigatorio: true, placeholder: 'Nome do professor' },
        { nome: 'email', rotulo: 'E-mail (login)', tipo: 'email', obrigatorio: true, placeholder: 'professor@escola.com' },
        { nome: 'disciplina', rotulo: 'Disciplina principal', placeholder: 'Ex.: Matemática' },
        {
          nome: 'senha',
          rotulo: form.id ? 'Redefinir senha' : 'Senha inicial',
          tipo: 'senha',
          ajuda: form.id ? 'Deixe em branco para manter a senha atual.' : 'Se ficar em branco, a senha será 123456.',
        },
        campoEscola(usuario, instituicoes),
      ]}
      formVazio={() => ({ nome: '', email: '', disciplina: '', senha: '', instituicaoId: usuario?.instituicaoId })}
      paraFormulario={(p) => ({ ...p, senha: '' })}
      salvar={(form, item) => (item ? atualizarUsuario('PROFESSOR', item.id, form) : adicionarUsuario('PROFESSOR', form))}
      remover={(item) => removerUsuario('PROFESSOR', item.id)}
      textoRemover="Desativar"
      mensagemRemover={(p) => `${p.nome} perde o acesso ao app. As turmas e notas lançadas são mantidas.`}
    />
  );
}
