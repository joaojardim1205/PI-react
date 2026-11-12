import React from 'react';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import TelaCadastro from '../../componentes/TelaCadastro';
import { idsIguais } from '../../util/ids';

export default function TelaCadastroAluno() {
  const { usuario } = useAutenticacao();
  const {
    alunos, turmas, instituicoes, adicionarAluno, atualizarAluno, removerAluno,
  } = useDados();
  const ehAdmin = usuario?.papel === 'admin';
  const ativas = turmas.filter((t) => t.ativa).sort((a, b) => a.nome.localeCompare(b.nome));
  const nomeTurma = (id) => turmas.find((t) => idsIguais(t.id, id))?.nome;
  const nomeEscola = (id) => instituicoes.find((i) => idsIguais(i.id, id))?.nome;

  return (
    <TelaCadastro
      titulo="Alunos"
      nomeItem="Aluno"
      icone="school-outline"
      itens={[...alunos].sort((a, b) => a.nome.localeCompare(b.nome))}
      buscarEm={(a) => [a.nome, a.matricula, a.email, nomeTurma(a.turmaId), a.responsavelNome]}
      linha={(a) => ({
        titulo: a.nome,
        subtitulo: `${nomeTurma(a.turmaId) || 'Sem turma'} · Matrícula ${a.matricula}`,
        detalhe: a.responsavelNome ? `Responsável: ${a.responsavelNome}` : undefined,
      })}
      campos={[
        { nome: 'nome', rotulo: 'Nome completo', obrigatorio: true, placeholder: 'Nome do aluno' },
        { nome: 'matricula', rotulo: 'Matrícula', obrigatorio: true, placeholder: 'Ex.: 2026001' },
        {
          nome: 'turmaId', rotulo: 'Turma', tipo: 'opcoes', obrigatorio: true,
          opcoes: ativas.map((t) => ({ valor: t.id, rotulo: ehAdmin ? `${t.nome} · ${nomeEscola(t.instituicaoId)}` : t.nome })),
        },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email', placeholder: 'aluno@escola.com' },
        { nome: 'responsavelNome', rotulo: 'Responsável', placeholder: 'Nome do responsável' },
        { nome: 'responsavelContato', rotulo: 'Telefone do responsável', tipo: 'telefone', placeholder: '(00) 90000-0000' },
      ]}
      formVazio={() => ({
        nome: '', matricula: '', turmaId: ativas[0]?.id, email: '', responsavelNome: '', responsavelContato: '',
      })}
      paraFormulario={(a) => ({ ...a })}
      salvar={(form, item) => (item ? atualizarAluno(item.id, form) : adicionarAluno(form))}
      remover={(item) => removerAluno(item.id)}
      textoRemover="Desativar"
      mensagemRemover={(a) => `${a.nome} sai das listas e chamadas. O histórico de notas é mantido.`}
    />
  );
}
