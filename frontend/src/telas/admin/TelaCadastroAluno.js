import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import { iniciaisDe } from '../../componentes/Avatar';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

/**
 * Tela do Coordenador para cadastrar e listar alunos.
 */
export default function TelaCadastroAluno() {
  const { alunos, turmas, buscarTurmaPorId, adicionarAluno, removerAluno } = useDados();

  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState({ nome: '', email: '', matricula: '', turmaId: turmas[0]?.id || '' });
  const [sucesso, setSucesso] = useState(null);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erroLocal, setErroLocal] = useState('');

  const definir = (chave) => (valor) => setForm((p) => ({ ...p, [chave]: valor }));

  const cadastrar = async () => {
    if (!form.nome || !form.matricula || !form.turmaId) {
      setErroLocal('Preencha nome, matrícula e selecione a turma.');
      return;
    }
    try {
      setErroLocal('');
      const novo = await adicionarAluno(form);
      setSucesso(novo);
      setForm({ nome: '', email: '', matricula: '', turmaId: turmas[0]?.id || '' });
      setModalAberto(false);
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível cadastrar o aluno.');
    }
  };

  return (
    <LayoutApp
      titulo="Alunos"
      subtitulo="Gerencie os estudantes matriculados."
      acaoDireita={{ icone: 'add', aoPressionar: () => { setErroLocal(''); setModalAberto(true); } }}
    >
      <View style={{ gap: 10 }}>
        {alunos.map((a, i) => {
          const turma = buscarTurmaPorId(a.turmaId);
          return (
            <EntradaAnimada key={a.id} indice={i}>
              <LinhaLista
                iniciais={iniciaisDe(a.nome)}
                corAvatar={Cores.verde}
                titulo={a.nome}
                subtitulo={`Matrícula: ${a.matricula} · ${turma?.nome || '—'}`}
                mostrarSeta={false}
                direita={
                  <Ionicons
                    name="trash-outline" size={20} color={Cores.coral}
                    onPress={() => setParaExcluir(a.id)} style={{ paddingHorizontal: 6 }}
                  />
                }
              />
            </EntradaAnimada>
          );
        })}
      </View>

      {/* MODAL CADASTRO */}
      <ModalFormulario visivel={modalAberto} aoFechar={() => setModalAberto(false)} titulo="Cadastro de aluno">
        <Campo rotulo="Nome Completo" valor={form.nome} aoMudar={definir('nome')} placeholder="Nome do aluno" />
        <Campo rotulo="E-mail" valor={form.email} aoMudar={definir('email')} placeholder="email@escola.com" tipoTeclado="email-address" />
        <Campo rotulo="Matrícula" valor={form.matricula} aoMudar={definir('matricula')} placeholder="2024XXX" />

        <Text style={e.rotuloTurma}>Turma</Text>
        <View style={e.turmasLinha}>
          {turmas.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={[e.turmaBotao, form.turmaId === t.id && e.turmaBotaoAtivo]}
              onPress={() => definir('turmaId')(t.id)}
              activeOpacity={0.75}
            >
              <Text style={[e.turmaTexto, form.turmaId === t.id && { color: Cores.branco }]}>{t.nome}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {erroLocal ? <Text style={e.erro}>{erroLocal}</Text> : null}

        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo="Cadastrar" aoPressionar={cadastrar} variante="sucesso" style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      {/* MODAL SUCESSO */}
      <ModalFormulario visivel={!!sucesso} aoFechar={() => setSucesso(null)} titulo="Cadastro realizado! 🎉">
        <View style={e.sucessoCaixa}>
          <Ionicons name="checkmark-circle" size={48} color={Cores.verde} />
          <Text style={e.sucessoTexto}>
            Parabéns, o(a) aluno(a) <Text style={e.negrito}>{sucesso?.nome}</Text> (matrícula{' '}
            <Text style={e.negrito}>{sucesso?.matricula}</Text>) agora faz parte da instituição e poderá
            acessar o sistema.
          </Text>
        </View>
        <View style={e.acoesModal}>
          <Botao titulo="Fechar" variante="contorno" aoPressionar={() => setSucesso(null)} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir?"
        aoConfirmar={async () => {
          try {
            await removerAluno(paraExcluir);
            setParaExcluir(null);
          } catch (erro) {
            setErroLocal(erro.message || 'Não foi possível excluir o aluno.');
            setParaExcluir(null);
          }
        }}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  rotuloTurma: { fontSize: 12, fontWeight: '700', color: Cores.texto, marginBottom: 8, marginTop: 2 },
  turmasLinha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  turmaBotao: {
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8,
    borderWidth: 1.5, borderColor: Cores.bordaSuave,
  },
  turmaBotaoAtivo: { backgroundColor: Cores.primaria, borderColor: Cores.primaria },
  turmaTexto: { fontSize: 13, fontWeight: '700', color: Cores.primaria },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 10 },
  sucessoCaixa: { alignItems: 'center', marginBottom: 8 },
  sucessoTexto: { fontSize: 14, color: Cores.texto, textAlign: 'center', marginTop: 12, lineHeight: 20 },
  negrito: { fontWeight: '800', color: Cores.primaria },
});
