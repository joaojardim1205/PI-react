import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import CartaoEntidade from '../../componentes/CartaoEntidade';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';

/**
 * Página da instituição: mostra as turmas vinculadas.
 */
export default function TelaInstituicao() {
  const router = useRouter();
  const { instituicaoId } = useLocalSearchParams();
  const { buscarInstituicaoPorId, buscarTurmasPorInstituicao, buscarAlunosPorTurma, adicionarTurma } = useDados();

  const instituicao = buscarInstituicaoPorId(instituicaoId);
  const minhasTurmas = buscarTurmasPorInstituicao(instituicaoId);

  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState({ nome: '', serie: 'Ensino Médio' });
  const [erro, setErro] = useState('');

  const salvarTurma = async () => {
    if (!form.nome.trim()) { setErro('Informe o nome da turma.'); return; }
    try {
      setErro('');
      await adicionarTurma({ nome: form.nome.trim(), serie: form.serie || 'Ensino Médio', instituicaoId });
      setForm({ nome: '', serie: 'Ensino Médio' });
      setModalAberto(false);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível cadastrar a turma.');
    }
  };

  if (!instituicao) {
    return (
      <LayoutApp titulo="Instituição" podeVoltar>
        <View style={e.vazio}>
          <Ionicons name="alert-circle-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Instituição não encontrada.</Text>
        </View>
      </LayoutApp>
    );
  }

  return (
    <LayoutApp
      titulo={instituicao.nome}
      subtitulo={instituicao.endereco || 'Selecione uma turma'}
      podeVoltar
      acaoDireita={{ icone: 'add', aoPressionar: () => setModalAberto(true) }}
    >
      {minhasTurmas.length === 0 ? (
        <View style={e.vazio}>
          <Ionicons name="folder-open-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Nenhuma turma cadastrada nesta instituição.</Text>
          <Botao titulo="Adicionar Turma" icone="add" aoPressionar={() => setModalAberto(true)} style={{ marginTop: 16 }} />
        </View>
      ) : (
        <View style={e.grade}>
          {minhasTurmas.map((t, i) => (
            <EntradaAnimada key={t.id} indice={i} style={e.coluna}>
              <CartaoEntidade
                icone="people-outline"
                titulo={t.nome}
                subtitulo={`${t.serie} · ${buscarAlunosPorTurma(t.id).length} alunos`}
                corBorda={Cores.azul}
                emblema={buscarAlunosPorTurma(t.id).length}
                aoPressionar={() => router.navigate(`/professor/turma/${t.id}`)}
              />
            </EntradaAnimada>
          ))}
          <EntradaAnimada indice={minhasTurmas.length} style={e.coluna}>
            <CartaoEntidade ehAdicionar titulo="Adicionar Turma" subtitulo="Nova turma" aoPressionar={() => setModalAberto(true)} />
          </EntradaAnimada>
        </View>
      )}

      <ModalFormulario visivel={modalAberto} aoFechar={() => setModalAberto(false)} titulo="Nova Turma">
        <Campo rotulo="Nome da Turma" valor={form.nome} aoMudar={(v) => setForm(p => ({ ...p, nome: v }))} placeholder="Ex: 2º AM" />
        <Campo rotulo="Série" valor={form.serie} aoMudar={(v) => setForm(p => ({ ...p, serie: v }))} placeholder="Ex: Ensino Médio" />
        {erro ? <Text style={e.erro}>{erro}</Text> : null}
        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo="Salvar" aoPressionar={salvarTurma} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  coluna: { width: '50%', padding: 6 },
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14, textAlign: 'center' },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
