import React from 'react';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import TelaCadastro, { campoEscola } from '../../componentes/TelaCadastro';
import { idsIguais } from '../../util/ids';

export default function TelaCadastroDisciplina() {
  const { usuario } = useAutenticacao();
  const {
    disciplinas, turmas, instituicoes, adicionarDisciplina, atualizarDisciplina, removerDisciplina,
  } = useDados();
  const nomeEscola = (id) => instituicoes.find((i) => idsIguais(i.id, id))?.nome;

  return (
    <TelaCadastro
      titulo="Disciplinas"
      nomeItem="Disciplina"
      icone="book-outline"
      itens={disciplinas}
      buscarEm={(d) => [d.nome, d.descricao]}
      linha={(d) => {
        const qtd = turmas.filter((t) => t.ativa && idsIguais(t.disciplinaId, d.id)).length;
        return {
          titulo: d.nome,
          subtitulo: d.descricao || `${qtd} turma(s)`,
          detalhe: usuario?.papel === 'admin' ? nomeEscola(d.instituicaoId) : undefined,
          icone: 'book-outline',
        };
      }}
      campos={[
        { nome: 'nome', rotulo: 'Nome', obrigatorio: true, placeholder: 'Ex.: Matemática' },
        { nome: 'descricao', rotulo: 'Descrição', tipo: 'multilinha', placeholder: 'Ementa, carga horária...' },
        campoEscola(usuario, instituicoes),
      ]}
      formVazio={() => ({ nome: '', descricao: '', instituicaoId: usuario?.instituicaoId })}
      paraFormulario={(d) => ({ ...d })}
      salvar={(form, item) => (item ? atualizarDisciplina(item.id, form) : adicionarDisciplina(form))}
      remover={(item) => removerDisciplina(item.id)}
      textoRemover="Excluir"
      mensagemRemover={() => 'As turmas e avaliações desta disciplina ficam sem disciplina vinculada.'}
    />
  );
}
