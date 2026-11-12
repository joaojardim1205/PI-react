import React from 'react';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import TelaCadastro, { campoEscola } from '../../componentes/TelaCadastro';
import { idsIguais } from '../../util/ids';

const PERIODOS = ['Manhã', 'Tarde', 'Noite', 'Integral'].map((p) => ({ valor: p, rotulo: p }));

export default function TelaCadastroTurma() {
  const { usuario } = useAutenticacao();
  const {
    turmas, alunos, professores, disciplinas, instituicoes, adicionarTurma, atualizarTurma, removerTurma,
  } = useDados();
  const ativas = turmas.filter((t) => t.ativa).sort((a, b) => a.nome.localeCompare(b.nome));
  const nome = (lista, id) => lista.find((item) => idsIguais(item.id, id))?.nome;

  return (
    <TelaCadastro
      titulo="Turmas"
      nomeItem="Turma"
      icone="easel-outline"
      itens={ativas}
      buscarEm={(t) => [t.nome, t.serie, nome(professores, t.professorId), nome(disciplinas, t.disciplinaId)]}
      linha={(t) => ({
        titulo: t.nome,
        subtitulo: [nome(disciplinas, t.disciplinaId), nome(professores, t.professorId) || 'Sem professor'].filter(Boolean).join(' · '),
        detalhe: [t.serie, t.periodo, t.anoLetivo, `${alunos.filter((a) => idsIguais(a.turmaId, t.id)).length} alunos`].filter(Boolean).join(' · '),
        icone: 'easel-outline',
      })}
      campos={(form) => {
        // Professor e disciplina precisam ser da mesma escola da turma.
        const daEscola = (item) => idsIguais(item.instituicaoId, form.instituicaoId);
        return [
          { nome: 'nome', rotulo: 'Nome da turma', obrigatorio: true, placeholder: 'Ex.: 9º Ano A' },
          campoEscola(usuario, instituicoes),
          { nome: 'serie', rotulo: 'Série', placeholder: 'Ex.: 9º Ano' },
          { nome: 'periodo', rotulo: 'Período', tipo: 'opcoes', opcoes: PERIODOS },
          { nome: 'anoLetivo', rotulo: 'Ano letivo', tipo: 'numero', placeholder: String(new Date().getFullYear()) },
          {
            nome: 'disciplinaId', rotulo: 'Disciplina', tipo: 'opcoes',
            opcoes: [{ valor: null, rotulo: 'Nenhuma' }, ...disciplinas.filter(daEscola).map((d) => ({ valor: d.id, rotulo: d.nome }))],
          },
          {
            nome: 'professorId', rotulo: 'Professor responsável', tipo: 'opcoes',
            opcoes: [{ valor: null, rotulo: 'Nenhum' }, ...professores.filter(daEscola).map((p) => ({ valor: p.id, rotulo: p.nome }))],
          },
          { nome: 'descricao', rotulo: 'Observações', tipo: 'multilinha' },
        ];
      }}
      formVazio={() => ({
        nome: '', serie: '', periodo: 'Manhã', anoLetivo: String(new Date().getFullYear()),
        disciplinaId: null, professorId: null, descricao: '', instituicaoId: usuario?.instituicaoId,
      })}
      paraFormulario={(t) => ({ ...t, anoLetivo: t.anoLetivo ? String(t.anoLetivo) : '' })}
      validar={(form) => (form.anoLetivo && !/^\d{4}$/.test(form.anoLetivo) ? 'Ano letivo deve ter 4 dígitos (ex.: 2026).' : null)}
      salvar={(form, item) => {
        const dados = { ...form, anoLetivo: form.anoLetivo ? Number(form.anoLetivo) : null };
        return item ? atualizarTurma(item.id, dados) : adicionarTurma(dados);
      }}
      remover={(item) => removerTurma(item.id)}
      textoRemover="Desativar"
      mensagemRemover={(t) => `${t.nome} sai das listas, mas notas, chamadas e diário ficam guardados.`}
    />
  );
}
