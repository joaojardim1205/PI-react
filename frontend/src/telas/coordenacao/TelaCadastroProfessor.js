import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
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

const FORM_VAZIO = { nome: '', email: '', disciplina: '' };

/**
 * Tela do Coordenador para cadastrar, editar e listar professores.
 */
export default function TelaCadastroProfessor() {
  const { professores, adicionarProfessor, atualizarProfessor, removerProfessor, recarregarDados } = useDados();
  const { mostrarToast } = useToast();

  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);
  const [sucesso, setSucesso] = useState(null);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erroLocal, setErroLocal] = useState('');
  const [salvando, setSalvando] = useState(false);

  const lista = useMemo(() => {
    if (!busca.trim()) return professores;
    const q = busca.trim().toLowerCase();
    return professores.filter((p) => p.nome.toLowerCase().includes(q) || (p.disciplina || '').toLowerCase().includes(q));
  }, [professores, busca]);

  const definir = (chave) => (valor) => setForm((p) => ({ ...p, [chave]: valor }));

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setErroLocal('');
    setModalAberto(true);
  };

  const abrirEdicao = (professor) => {
    setEditandoId(professor.id);
    setForm({ nome: professor.nome, email: professor.email, disciplina: professor.disciplina });
    setErroLocal('');
    setModalAberto(true);
  };

  const salvar = async () => {
    if (!form.nome || !form.email) {
      setErroLocal('Preencha nome e e-mail.');
      return;
    }
    setSalvando(true);
    try {
      setErroLocal('');
      if (editandoId) {
        await atualizarProfessor(editandoId, form);
        mostrarToast('Professor atualizado.');
        setModalAberto(false);
      } else {
        const novo = await adicionarProfessor({ ...form, usuario: form.email, senha: '123456' });
        setSucesso(novo);
        setModalAberto(false);
      }
      setForm(FORM_VAZIO);
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível salvar o professor.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <LayoutApp
      titulo="Professores"
      subtitulo="Gerencie os docentes cadastrados."
      acaoDireita={{ icone: 'person-add', aoPressionar: abrirNovo }}
      aoAtualizar={recarregarDados}
    >
      <Campo valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por nome ou disciplina" />

      {lista.length === 0 ? (
        <EstadoVazio
          icone="people-outline"
          titulo="Nenhum professor encontrado"
          mensagem={busca ? 'Tente outro termo de busca.' : 'Cadastre o primeiro professor da instituição.'}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {lista.map((p, i) => (
            <EntradaAnimada key={p.id} indice={i}>
              <LinhaLista
                iniciais={iniciaisDe(p.nome)}
                corAvatar={Cores.azul}
                titulo={p.nome}
                subtitulo={`${p.disciplina ? p.disciplina + ' · ' : ''}${p.email}`}
                mostrarSeta={false}
                aoPressionar={() => abrirEdicao(p)}
                direita={
                  <View style={e.acoesLinha}>
                    <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                    <TouchableOpacity
                      onPress={() => setParaExcluir(p.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="trash-outline" size={20} color={Cores.coral} />
                    </TouchableOpacity>
                  </View>
                }
              />
            </EntradaAnimada>
          ))}
        </View>
      )}

      {/* MODAL CADASTRO / EDIÇÃO */}
      <ModalFormulario
        visivel={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editandoId ? 'Editar professor' : 'Cadastro de professor'}
      >
        <Campo rotulo="Nome Completo" valor={form.nome} aoMudar={definir('nome')} placeholder="Nome do professor" />
        <Campo rotulo="E-mail (usado no login)" valor={form.email} aoMudar={definir('email')} placeholder="email@escola.com" tipoTeclado="email-address" />
        <Campo rotulo="Disciplina" valor={form.disciplina} aoMudar={definir('disciplina')} placeholder="Ex: Matemática" />

        {erroLocal ? <Text style={e.erro}>{erroLocal}</Text> : null}
        {!editandoId ? <Text style={e.aviso}>Senha inicial: 123456 (o professor poderá alterar depois).</Text> : null}

        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo={editandoId ? 'Salvar' : 'Cadastrar'} aoPressionar={salvar} carregando={salvando} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      {/* MODAL SUCESSO */}
      <ModalFormulario visivel={!!sucesso} aoFechar={() => setSucesso(null)} titulo="Cadastro realizado! 🎉">
        <View style={e.sucessoCaixa}>
          <Ionicons name="checkmark-circle" size={48} color={Cores.verde} />
          <Text style={e.sucessoTexto}>
            Parabéns, o(a) professor(a) <Text style={e.negrito}>{sucesso?.nome}</Text> agora poderá acessar o
            sistema com o e-mail <Text style={e.negrito}>{sucesso?.email}</Text> e a senha inicial 123456.
          </Text>
        </View>
        <View style={e.acoesModal}>
          <Botao titulo="Fechar" aoPressionar={() => setSucesso(null)} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir?"
        aoConfirmar={async () => {
          try {
            await removerProfessor(paraExcluir);
            mostrarToast('Professor removido.');
            setParaExcluir(null);
          } catch (erro) {
            mostrarToast(erro.message || 'Não foi possível remover o professor.', 'erro');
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
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  aviso: { fontSize: 11, color: Cores.textoClaro, marginTop: 6, marginBottom: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 10 },
  sucessoCaixa: { alignItems: 'center', marginBottom: 8 },
  sucessoTexto: { fontSize: 14, color: Cores.texto, textAlign: 'center', marginTop: 12, lineHeight: 20 },
  negrito: { fontWeight: '800', color: Cores.primaria },
});
