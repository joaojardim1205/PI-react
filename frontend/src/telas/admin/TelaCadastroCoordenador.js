import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Cores } from '../../estilos/tema';
import { api } from '../../servicos/api';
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

const FORM_VAZIO = { nome: '', email: '', instituicaoId: '' };

/**
 * Tela da Administração para cadastrar, editar e gerenciar coordenações.
 * Exclusiva do papel ADMIN — busca/cria/edita/remove direto pelo endpoint
 * /usuarios (cross-instituição), sem passar pelo ContextoDados.
 */
export default function TelaCadastroCoordenador() {
  const { instituicoes } = useDados();
  const { mostrarToast } = useToast();

  const [coordenadores, setCoordenadores] = useState([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);
  const [sucesso, setSucesso] = useState(null);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erroLocal, setErroLocal] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregandoLista(true);
    try {
      const lista = await api.get('/usuarios?role=COORDENADOR');
      setCoordenadores(lista || []);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível carregar as coordenações.', 'erro');
    } finally {
      setCarregandoLista(false);
    }
  }, [mostrarToast]);

  useEffect(() => { carregar(); }, [carregar]);

  const nomeInstituicao = (id) => instituicoes.find((i) => String(i.id) === String(id))?.nome || '—';

  const lista = useMemo(() => {
    if (!busca.trim()) return coordenadores;
    const q = busca.trim().toLowerCase();
    return coordenadores.filter((c) => c.nome.toLowerCase().includes(q) || nomeInstituicao(c.instituicaoId).toLowerCase().includes(q));
  }, [coordenadores, busca, instituicoes]);

  const definir = (chave) => (valor) => setForm((p) => ({ ...p, [chave]: valor }));

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setErroLocal('');
    setModalAberto(true);
  };

  const abrirEdicao = (coordenador) => {
    setEditandoId(coordenador.id);
    setForm({ nome: coordenador.nome, email: coordenador.email, instituicaoId: coordenador.instituicaoId });
    setErroLocal('');
    setModalAberto(true);
  };

  const salvar = async () => {
    if (!form.nome || !form.email || !form.instituicaoId) {
      setErroLocal('Preencha nome, e-mail e selecione a instituição.');
      return;
    }
    setSalvando(true);
    try {
      setErroLocal('');
      if (editandoId) {
        const atualizado = await api.put(`/usuarios/${editandoId}`, {
          nome: form.nome, email: form.email, instituicao_id: form.instituicaoId,
        });
        setCoordenadores((lst) => lst.map((item) => (item.id === editandoId ? atualizado : item)));
        mostrarToast('Coordenação atualizada.');
        setModalAberto(false);
      } else {
        const novo = await api.post('/usuarios', {
          nome: form.nome,
          email: form.email,
          instituicao_id: form.instituicaoId,
          role: 'COORDENADOR',
          senha: '123456',
        });
        setCoordenadores((lst) => [...lst, novo]);
        setSucesso(novo);
        setModalAberto(false);
      }
      setForm(FORM_VAZIO);
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível salvar a coordenação.');
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExcluir = async () => {
    try {
      await api.del(`/usuarios/${paraExcluir}`);
      setCoordenadores((lst) => lst.filter((item) => item.id !== paraExcluir));
      mostrarToast('Coordenação removida.');
      setParaExcluir(null);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível remover a coordenação.', 'erro');
      setParaExcluir(null);
    }
  };

  return (
    <LayoutApp
      titulo="Coordenações"
      subtitulo="Cadastre e gerencie as coordenações de cada instituição."
      acaoDireita={{ icone: 'person-add', aoPressionar: abrirNovo }}
      aoAtualizar={carregar}
    >
      <Campo valor={busca} aoMudar={setBusca} placeholder="🔍  Buscar por nome ou instituição" />

      {!carregandoLista && lista.length === 0 ? (
        <EstadoVazio
          icone="shield-checkmark-outline"
          titulo="Nenhuma coordenação encontrada"
          mensagem={busca ? 'Tente outro termo de busca.' : 'Cadastre a primeira coordenação de uma instituição.'}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {lista.map((c, i) => (
            <EntradaAnimada key={c.id} indice={i}>
              <LinhaLista
                iniciais={iniciaisDe(c.nome)}
                corAvatar={Cores.roxo}
                titulo={c.nome}
                subtitulo={`${nomeInstituicao(c.instituicaoId)} · ${c.email}`}
                mostrarSeta={false}
                aoPressionar={() => abrirEdicao(c)}
                direita={
                  <View style={e.acoesLinha}>
                    <Ionicons name="create-outline" size={20} color={Cores.textoClaro} />
                    <TouchableOpacity
                      onPress={() => setParaExcluir(c.id)}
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
        titulo={editandoId ? 'Editar coordenação' : 'Cadastro de coordenação'}
      >
        <Campo rotulo="Nome Completo" valor={form.nome} aoMudar={definir('nome')} placeholder="Nome do(a) coordenador(a)" />
        <Campo rotulo="E-mail (usado no login)" valor={form.email} aoMudar={definir('email')} placeholder="email@escola.com" tipoTeclado="email-address" />

        <Text style={e.rotuloInstituicao}>Instituição</Text>
        <View style={e.instituicoesLinha}>
          {instituicoes.map((inst) => (
            <TouchableOpacity
              key={inst.id}
              style={[e.instituicaoBotao, String(form.instituicaoId) === String(inst.id) && { backgroundColor: inst.cor, borderColor: inst.cor }]}
              onPress={() => definir('instituicaoId')(inst.id)}
              activeOpacity={0.75}
            >
              <Text style={[e.instituicaoTexto, String(form.instituicaoId) === String(inst.id) && { color: Cores.branco }]}>{inst.nome}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {erroLocal ? <Text style={e.erro}>{erroLocal}</Text> : null}
        {!editandoId ? <Text style={e.aviso}>Senha inicial: 123456 (a coordenação poderá alterar depois).</Text> : null}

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
            A coordenação <Text style={e.negrito}>{sucesso?.nome}</Text> agora poderá acessar o sistema com
            o e-mail <Text style={e.negrito}>{sucesso?.email}</Text> e a senha inicial 123456.
          </Text>
        </View>
        <View style={e.acoesModal}>
          <Botao titulo="Fechar" variante="contorno" aoPressionar={() => setSucesso(null)} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir esta coordenação?"
        aoConfirmar={confirmarExcluir}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  acoesLinha: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 6 },
  rotuloInstituicao: { fontSize: 12, fontWeight: '700', color: Cores.texto, marginBottom: 8, marginTop: 2 },
  instituicoesLinha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  instituicaoBotao: {
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8,
    borderWidth: 1.5, borderColor: Cores.bordaSuave,
  },
  instituicaoTexto: { fontSize: 13, fontWeight: '700', color: Cores.primaria },
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  aviso: { fontSize: 11, color: Cores.textoClaro, marginTop: 6, marginBottom: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 10 },
  sucessoCaixa: { alignItems: 'center', marginBottom: 8 },
  sucessoTexto: { fontSize: 14, color: Cores.texto, textAlign: 'center', marginTop: 12, lineHeight: 20 },
  negrito: { fontWeight: '800', color: Cores.primaria },
});
