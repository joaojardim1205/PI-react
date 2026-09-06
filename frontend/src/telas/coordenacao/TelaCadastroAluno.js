import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useToast } from '../../contextos/ContextoToast';
import LayoutApp from '../../componentes/LayoutApp';
import LinhaLista from '../../componentes/LinhaLista';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import EstadoVazio from '../../componentes/EstadoVazio';
import { iniciaisDe } from '../../componentes/Avatar';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import Botao from '../../componentes/Botao';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

const formVazio = (turmas) => ({ nome: '', email: '', matricula: '', turmaId: turmas[0]?.id || '' });

/**
 * Tela do Coordenador para cadastrar, editar e listar alunos.
 */
export default function TelaCadastroAluno() {
  const { alunos, turmas, buscarTurmaPorId, adicionarAluno, atualizarAluno, removerAluno, recarregarDados } = useDados();
  const { mostrarToast } = useToast();

  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(() => formVazio(turmas));
  const [sucesso, setSucesso] = useState(null);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erroLocal, setErroLocal] = useState('');
  const [salvando, setSalvando] = useState(false);

  const lista = useMemo(() => {
    if (!busca.trim()) return alunos;
    const q = busca.trim().toLowerCase();
    return alunos.filter((a) => a.nome.toLowerCase().includes(q) || a.matricula.toLowerCase().includes(q));
  }, [alunos, busca]);

  const definir = (chave) => (valor) => setForm((p) => ({ ...p, [chave]: valor }));

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(formVazio(turmas));
    setErroLocal('');
    setModalAberto(true);
  };

  const abrirEdicao = (aluno) => {
    setEditandoId(aluno.id);
    setForm({ nome: aluno.nome, email: aluno.email, matricula: aluno.matricula, turmaId: aluno.turmaId });
    setErroLocal('');
    setModalAberto(true);
  };

  const salvar = async () => {
    if (!form.nome || !form.matricula || !form.turmaId) {
      setErroLocal('Preencha nome, matrícula e selecione a turma.');
      return;
    }
    setSalvando(true);
    try {
      setErroLocal('');
      if (editandoId) {
        await atualizarAluno(editandoId, form);
        mostrarToast('Aluno atualizado.');
        setModalAberto(false);
      } else {
        const novo = await adicionarAluno(form);
        setSucesso(novo);
        setModalAberto(false);
      }
      setForm(formVazio(turmas));
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível salvar o aluno.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <LayoutApp
      titulo="Alunos"
      subtitulo="Gerencie os estudantes matriculados."
      acaoDireita={{ icone: 'add', aoPressionar: abrirNovo }}
      aoAtualizar={recarregarDados}
    >
      <Campo valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por nome ou matrícula" />

      {lista.length === 0 ? (
        <EstadoVazio
          icone="school-outline"
          titulo="Nenhum aluno encontrado"
          mensagem={busca ? 'Tente outro termo de busca.' : 'Matricule o primeiro aluno da instituição.'}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {lista.map((a, i) => {
            const turma = buscarTurmaPorId(a.turmaId);
            return (
              <EntradaAnimada key={a.id} indice={i}>
                <LinhaLista
                  iniciais={iniciaisDe(a.nome)}
                  corAvatar={Cores.verde}
                  titulo={a.nome}
                  subtitulo={`Matrícula: ${a.matricula} · ${turma?.nome || '—'}`}
                  mostrarSeta={false}
                  aoPressionar={() => abrirEdicao(a)}
                  direita={
                    <View style={e.acoesLinha}>
                      <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                      <TouchableOpacity
                        onPress={() => setParaExcluir(a.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                      </TouchableOpacity>
                    </View>
                  }
                />
              </EntradaAnimada>
            );
          })}
        </View>
      )}

      {/* MODAL CADASTRO / EDIÇÃO */}
      <ModalFormulario
        visivel={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editandoId ? 'Editar aluno' : 'Cadastro de aluno'}
      >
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
          <Botao titulo={editandoId ? 'Salvar' : 'Cadastrar'} aoPressionar={salvar} carregando={salvando} variante="sucesso" style={{ flex: 1 }} />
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
            mostrarToast('Aluno removido.');
            setParaExcluir(null);
          } catch (erro) {
            mostrarToast(erro.message || 'Não foi possível excluir o aluno.', 'erro');
            setParaExcluir(null);
          }
        }}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  acoesLinha: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 6 },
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
