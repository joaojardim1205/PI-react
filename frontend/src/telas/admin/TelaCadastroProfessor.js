import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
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

const FORM_VAZIO = { nome: '', email: '', usuario: '', disciplina: '' };

/**
 * Tela do Coordenador para cadastrar e listar professores.
 */
export default function TelaCadastroProfessor() {
  const { professores, adicionarProfessor, removerProfessor } = useDados();

  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState(FORM_VAZIO);
  const [sucesso, setSucesso] = useState(null);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erroLocal, setErroLocal] = useState('');

  const definir = (chave) => (valor) => setForm((p) => ({ ...p, [chave]: valor }));

  const cadastrar = async () => {
    if (!form.nome || !form.email) {
      setErroLocal('Preencha nome e e-mail.');
      return;
    }
    try {
      setErroLocal('');
      const novo = await adicionarProfessor({ ...form, usuario: form.email, senha: '123456' });
      setSucesso(novo);
      setForm(FORM_VAZIO);
      setModalAberto(false);
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível cadastrar o professor.');
    }
  };

  return (
    <LayoutApp
      titulo="Professores"
      subtitulo="Gerencie os docentes cadastrados."
      acaoDireita={{ icone: 'person-add', aoPressionar: () => { setErroLocal(''); setModalAberto(true); } }}
    >
      <View style={{ gap: 10 }}>
        {professores.map((p, i) => (
          <EntradaAnimada key={p.id} indice={i}>
            <LinhaLista
              iniciais={iniciaisDe(p.nome)}
              corAvatar={Cores.azul}
              titulo={p.nome}
              subtitulo={`${p.disciplina ? p.disciplina + ' · ' : ''}${p.email} · ${p.usuario}`}
              mostrarSeta={false}
              direita={
                <Ionicons
                  name="trash-outline" size={20} color={Cores.coral}
                  onPress={() => setParaExcluir(p.id)} style={{ paddingHorizontal: 6 }}
                />
              }
            />
          </EntradaAnimada>
        ))}
      </View>

      {/* MODAL CADASTRO */}
      <ModalFormulario visivel={modalAberto} aoFechar={() => setModalAberto(false)} titulo="Cadastro de professor">
        <Campo rotulo="Nome Completo" valor={form.nome} aoMudar={definir('nome')} placeholder="Nome do professor" />
        <Campo rotulo="E-mail (usado no login)" valor={form.email} aoMudar={definir('email')} placeholder="email@escola.com" tipoTeclado="email-address" />
        <Campo rotulo="Disciplina" valor={form.disciplina} aoMudar={definir('disciplina')} placeholder="Ex: Matemática" />

        {erroLocal ? <Text style={e.erro}>{erroLocal}</Text> : null}
        <Text style={e.aviso}>Senha inicial: 123456 (o professor poderá alterar depois).</Text>

        <View style={e.acoesModal}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalAberto(false)} style={{ flex: 1 }} />
          <Botao titulo="Cadastrar" aoPressionar={cadastrar} style={{ flex: 1 }} />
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
          <Text style={e.sucessoPergunta}>Deseja enviar um e-mail de parabéns ao(à) professor(a)?</Text>
        </View>
        <View style={e.acoesModal}>
          <Botao titulo="Não enviar" variante="contorno" aoPressionar={() => setSucesso(null)} style={{ flex: 1 }} />
          <Botao titulo="Enviar e-mail" icone="mail-outline" aoPressionar={() => setSucesso(null)} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={!!paraExcluir}
        mensagem="Quer mesmo excluir?"
        aoConfirmar={async () => {
          try {
            await removerProfessor(paraExcluir);
            setParaExcluir(null);
          } catch (erro) {
            setErroLocal(erro.message || 'Não foi possível remover o professor.');
            setParaExcluir(null);
          }
        }}
        aoCancelar={() => setParaExcluir(null)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  erro: { color: Cores.coral, fontSize: 12, marginTop: 4 },
  aviso: { fontSize: 11, color: Cores.textoClaro, marginTop: 6, marginBottom: 4 },
  acoesModal: { flexDirection: 'row', gap: 10, marginTop: 10 },
  sucessoCaixa: { alignItems: 'center', marginBottom: 8 },
  sucessoTexto: { fontSize: 14, color: Cores.texto, textAlign: 'center', marginTop: 12, lineHeight: 20 },
  sucessoPergunta: { fontSize: 13, color: Cores.textoClaro, textAlign: 'center', marginTop: 14, fontWeight: '600' },
  negrito: { fontWeight: '800', color: Cores.primaria },
});
