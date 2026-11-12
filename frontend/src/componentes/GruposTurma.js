import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores, Espaco, Raio } from '../estilos/tema';
import { useDados } from '../contextos/ContextoDados';
import { useToast } from '../contextos/ContextoToast';
import Cartao from './Cartao';
import Botao from './Botao';
import Campo from './Campo';
import EstadoVazio from './EstadoVazio';
import ModalFormulario from './ModalFormulario';
import PopupConfirmacao from './PopupConfirmacao';
import { idsIguais } from '../util/ids';

const GRUPO_VAZIO = () => ({ nome: '', descricao: '', alunoIds: [] });

/**
 * Grupos de trabalho de uma turma: lista, cria, edita integrantes e exclui.
 * Toque no grupo para editar; segure para excluir.
 */
export default function GruposTurma({ turmaId, alunos }) {
  const { buscarGruposPorTurma, salvarGrupo, removerGrupo } = useDados();
  const { mostrarToast } = useToast();
  const [form, setForm] = useState(null); // null fechado; { id? ... } edição/novo
  const [excluir, setExcluir] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const grupos = buscarGruposPorTurma(turmaId);
  // Só conta quem ainda está na turma (o aluno pode ter mudado de turma depois).
  const integrantes = (grupo) => alunos.filter((a) => grupo.alunoIds.some((id) => idsIguais(id, a.id)));
  const grupoDoAluno = (alunoId) => grupos.find((g) => !idsIguais(g.id, form?.id) && g.alunoIds.some((id) => idsIguais(id, alunoId)));

  const alternarAluno = (alunoId) => setForm((f) => ({
    ...f,
    alunoIds: f.alunoIds.some((id) => idsIguais(id, alunoId))
      ? f.alunoIds.filter((id) => !idsIguais(id, alunoId))
      : [...f.alunoIds, alunoId],
  }));

  const salvar = async () => {
    if (!form.nome.trim()) { mostrarToast('Dê um nome para o grupo.', 'erro'); return; }
    setSalvando(true);
    try {
      await salvarGrupo(form.id, {
        turmaId,
        nome: form.nome.trim(),
        descricao: form.descricao.trim(),
        alunoIds: form.alunoIds.filter((id) => alunos.some((a) => idsIguais(a.id, id))),
      });
      mostrarToast(form.id ? 'Grupo atualizado.' : 'Grupo criado.');
      setForm(null);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível salvar o grupo.', 'erro');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <Botao titulo="Novo grupo" icone="add" variante="secundario" aoPressionar={() => setForm(GRUPO_VAZIO())} />
      {grupos.length === 0 ? (
        <EstadoVazio icone="people-circle-outline" titulo="Nenhum grupo" mensagem="Monte grupos para trabalhos e seminários." />
      ) : grupos.map((g) => {
        const membros = integrantes(g);
        return (
          <Cartao
            key={g.id}
            aoPressionar={() => setForm({ id: g.id, nome: g.nome, descricao: g.descricao, alunoIds: membros.map((a) => a.id) })}
            aoSegurar={() => setExcluir(g)}
            acessivel={`Grupo ${g.nome}, ${membros.length} integrantes`}
          >
            <View style={e.topo}>
              <Text style={e.nome}>{g.nome}</Text>
              <Text style={e.contagem}>{membros.length} {membros.length === 1 ? 'aluno' : 'alunos'}</Text>
            </View>
            {g.descricao ? <Text style={e.descricao}>{g.descricao}</Text> : null}
            <Text style={e.membros}>{membros.length ? membros.map((a) => a.nome).join(', ') : 'Sem integrantes'}</Text>
          </Cartao>
        );
      })}

      <ModalFormulario
        visivel={Boolean(form)}
        aoFechar={() => setForm(null)}
        titulo={form?.id ? 'Editar grupo' : 'Novo grupo'}
        rodape={(
          <View style={{ gap: Espaco.xs }}>
            <Botao titulo="Salvar grupo" icone="checkmark" carregando={salvando} aoPressionar={salvar} />
            {form?.id ? (
              <Botao titulo="Excluir grupo" icone="trash-outline" variante="fantasma" cor={Cores.perigo} aoPressionar={() => { setExcluir(form); setForm(null); }} />
            ) : null}
          </View>
        )}
      >
        {form ? (
          <>
            <Campo rotulo="Nome do grupo *" valor={form.nome} aoMudar={(v) => setForm((f) => ({ ...f, nome: v }))} placeholder="Ex.: Grupo 1" />
            <Campo rotulo="Descrição" valor={form.descricao} aoMudar={(v) => setForm((f) => ({ ...f, descricao: v }))} placeholder="Tema do trabalho, data de entrega..." />
            <Text style={e.rotulo}>Integrantes ({form.alunoIds.length})</Text>
            {alunos.length === 0 ? <Text style={e.descricao}>A turma ainda não tem alunos.</Text> : alunos.map((a) => {
              const marcado = form.alunoIds.some((id) => idsIguais(id, a.id));
              const outro = grupoDoAluno(a.id);
              return (
                <Pressable
                  key={a.id}
                  onPress={() => alternarAluno(a.id)}
                  style={({ pressed }) => [e.aluno, pressed && { opacity: 0.7 }]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: marcado }}
                  accessibilityLabel={a.nome}
                >
                  <Ionicons name={marcado ? 'checkbox' : 'square-outline'} size={22} color={marcado ? Cores.primaria : Cores.textoFraco} />
                  <View style={{ flex: 1 }}>
                    <Text style={e.alunoNome}>{a.nome}</Text>
                    {outro ? <Text style={e.alunoInfo}>Também em {outro.nome}</Text> : null}
                  </View>
                </Pressable>
              );
            })}
          </>
        ) : null}
      </ModalFormulario>

      <PopupConfirmacao
        visivel={Boolean(excluir)}
        titulo="Excluir grupo?"
        mensagem={`"${excluir?.nome}" será apagado. Os alunos continuam na turma.`}
        textoConfirmar="Excluir"
        perigo
        aoCancelar={() => setExcluir(null)}
        aoConfirmar={async () => {
          try { await removerGrupo(excluir.id); mostrarToast('Grupo excluído.'); } catch (erro) { mostrarToast(erro.message, 'erro'); }
          setExcluir(null);
        }}
      />
    </>
  );
}

const e = StyleSheet.create({
  topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Espaco.sm },
  nome: { flex: 1, fontSize: 16, fontWeight: '700', color: Cores.texto },
  contagem: { fontSize: 12, fontWeight: '800', color: Cores.roxo, textTransform: 'uppercase' },
  descricao: { fontSize: 14, color: Cores.textoClaro, marginTop: 4, lineHeight: 20 },
  membros: { fontSize: 13, color: Cores.texto, marginTop: Espaco.sm, lineHeight: 19 },
  rotulo: { fontSize: 13, fontWeight: '700', color: Cores.textoClaro, marginTop: Espaco.sm },
  aluno: {
    flexDirection: 'row', alignItems: 'center', gap: Espaco.sm,
    paddingVertical: Espaco.sm, paddingHorizontal: Espaco.xs, borderRadius: Raio.md,
  },
  alunoNome: { fontSize: 15, color: Cores.texto },
  alunoInfo: { fontSize: 12, color: Cores.textoFraco, marginTop: 2 },
});
