import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Cores, Espaco, corPorPapel } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import { useToast } from '../contextos/ContextoToast';
import Tela from './Tela';
import LinhaLista from './LinhaLista';
import Campo, { Busca } from './Campo';
import Botao from './Botao';
import EstadoVazio from './EstadoVazio';
import ModalFormulario from './ModalFormulario';
import PopupConfirmacao from './PopupConfirmacao';
import { SeletorOpcao, SeletorCor } from './Seletores';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Tela de cadastro dirigida por configuração: lista com busca + folha de formulário.
 *
 * campos: [{ nome, rotulo, tipo: 'texto'|'email'|'senha'|'numero'|'telefone'|'multilinha'|'opcoes'|'cor',
 *            obrigatorio, placeholder, ajuda, opcoes: [{valor, rotulo}], oculto, apenasNovo }]
 *         — ou uma função (form) => campos, quando as opções dependem do que já foi preenchido.
 * linha(item) → { titulo, subtitulo, detalhe, cor, icone }
 * salvar(form, itemEditado | null) e remover(item) são assíncronas (podem lançar erro).
 */
export default function TelaCadastro({
  titulo,
  subtitulo,
  nomeItem,
  icone = 'file-tray-outline',
  itens,
  buscarEm,
  linha,
  campos,
  formVazio,
  paraFormulario,
  salvar,
  remover,
  textoRemover = 'Remover',
  mensagemRemover,
  validar,
}) {
  const { usuario } = useAutenticacao();
  const { mostrarToast } = useToast();
  const cor = corPorPapel(usuario?.papel);
  const [busca, setBusca] = useState('');
  const [editando, setEditando] = useState(null); // null = fechado, {} = novo, item = edição
  const [form, setForm] = useState({});
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [confirmarRemocao, setConfirmarRemocao] = useState(false);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return itens;
    return itens.filter((item) => buscarEm(item).some((t) => String(t || '').toLowerCase().includes(termo)));
  }, [itens, busca, buscarEm]);

  const ehNovo = editando && !editando.id;
  const camposVisiveis = (typeof campos === 'function' ? campos(form) : campos).filter((c) => !c.oculto && !(c.apenasNovo && !ehNovo));
  const definir = (nome) => (valor) => { setForm((f) => ({ ...f, [nome]: valor })); setErros((x) => ({ ...x, [nome]: null })); };

  const abrir = (item) => {
    setEditando(item || {});
    setForm(item ? paraFormulario(item) : formVazio());
    setErros({});
  };

  const enviar = async () => {
    const novosErros = {};
    for (const campo of camposVisiveis) {
      const valor = typeof form[campo.nome] === 'string' ? form[campo.nome].trim() : form[campo.nome];
      if (campo.obrigatorio && (valor === undefined || valor === null || valor === '')) novosErros[campo.nome] = 'Campo obrigatório.';
      else if (campo.tipo === 'email' && valor && !EMAIL_VALIDO.test(valor)) novosErros[campo.nome] = 'E-mail inválido.';
      else if (campo.tipo === 'senha' && valor && valor.length < 6) novosErros[campo.nome] = 'Mínimo de 6 caracteres.';
    }
    const erroGeral = !Object.keys(novosErros).length && validar ? validar(form, editando) : null;
    if (erroGeral) novosErros.geral = erroGeral;
    if (Object.keys(novosErros).length) { setErros(novosErros); return; }

    setSalvando(true);
    try {
      const limpo = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
      await salvar(limpo, ehNovo ? null : editando);
      mostrarToast(ehNovo ? `${nomeItem} cadastrado(a).` : 'Alterações salvas.');
      setEditando(null);
    } catch (erro) {
      setErros({ geral: erro.message || 'Não foi possível salvar.' });
    } finally {
      setSalvando(false);
    }
  };

  const confirmarRemover = async () => {
    setConfirmarRemocao(false);
    try {
      await remover(editando);
      mostrarToast(`${nomeItem} removido(a).`);
      setEditando(null);
    } catch (erro) {
      setErros({ geral: erro.message || 'Não foi possível remover.' });
    }
  };

  const renderCampo = (campo) => {
    const props = { rotulo: campo.rotulo + (campo.obrigatorio ? ' *' : ''), valor: form[campo.nome] };
    if (campo.tipo === 'opcoes') {
      return (
        <View key={campo.nome}>
          <SeletorOpcao {...props} opcoes={campo.opcoes} aoSelecionar={definir(campo.nome)} cor={cor} />
          {erros[campo.nome] ? <Text style={e.erro}>{erros[campo.nome]}</Text> : null}
        </View>
      );
    }
    if (campo.tipo === 'cor') return <SeletorCor key={campo.nome} {...props} aoSelecionar={definir(campo.nome)} />;
    return (
      <Campo
        key={campo.nome}
        {...props}
        aoMudar={definir(campo.nome)}
        placeholder={campo.placeholder}
        ajuda={campo.ajuda}
        erro={erros[campo.nome]}
        segura={campo.tipo === 'senha'}
        multiline={campo.tipo === 'multilinha'}
        tipoTeclado={{ email: 'email-address', numero: 'number-pad', telefone: 'phone-pad' }[campo.tipo] || 'default'}
        autoCapitalize={campo.tipo === 'email' || campo.tipo === 'senha' ? 'none' : 'sentences'}
        autoCorrect={campo.tipo !== 'email'}
      />
    );
  };

  return (
    <Tela
      titulo={titulo}
      subtitulo={subtitulo || `${itens.length} cadastrado(s)`}
      acoes={[{ icone: 'add', rotulo: `Novo ${nomeItem}`, aoPressionar: () => abrir(null) }]}
    >
      {itens.length > 4 ? <Busca valor={busca} aoMudar={setBusca} placeholder={`Buscar ${titulo.toLowerCase()}`} /> : null}

      {filtrados.length === 0 ? (
        <EstadoVazio
          icone={icone}
          titulo={busca ? 'Nada encontrado' : `Nenhum(a) ${nomeItem.toLowerCase()} ainda`}
          mensagem={busca ? 'Tente outro termo de busca.' : 'Toque no + para cadastrar o primeiro.'}
          acao={busca ? null : { titulo: `Cadastrar ${nomeItem.toLowerCase()}`, icone: 'add', aoPressionar: () => abrir(null) }}
        />
      ) : filtrados.map((item) => (
        <LinhaLista key={item.id} {...linha(item)} cor={linha(item).cor || cor} aoPressionar={() => abrir(item)} />
      ))}

      <ModalFormulario
        visivel={Boolean(editando)}
        aoFechar={() => setEditando(null)}
        titulo={ehNovo ? `Novo ${nomeItem.toLowerCase()}` : `Editar ${nomeItem.toLowerCase()}`}
        rodape={(
          <View style={e.rodape}>
            {erros.geral ? <Text style={e.erroGeral}>{erros.geral}</Text> : null}
            <Botao titulo={ehNovo ? 'Cadastrar' : 'Salvar alterações'} icone="checkmark" cor={cor} carregando={salvando} aoPressionar={enviar} />
            {!ehNovo && remover ? (
              <Botao titulo={textoRemover} icone="trash-outline" variante="fantasma" cor={Cores.perigo} aoPressionar={() => setConfirmarRemocao(true)} />
            ) : null}
          </View>
        )}
      >
        {camposVisiveis.map(renderCampo)}
      </ModalFormulario>

      <PopupConfirmacao
        visivel={confirmarRemocao}
        titulo={`${textoRemover} ${nomeItem.toLowerCase()}?`}
        mensagem={editando && mensagemRemover ? mensagemRemover(editando) : undefined}
        textoConfirmar={textoRemover}
        perigo
        aoConfirmar={confirmarRemover}
        aoCancelar={() => setConfirmarRemocao(false)}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  rodape: { gap: Espaco.xs },
  erro: { color: Cores.perigo, fontSize: 13, fontWeight: '600', marginTop: -6, marginBottom: Espaco.sm },
  erroGeral: { color: Cores.perigo, fontSize: 14, fontWeight: '600', textAlign: 'center', marginBottom: Espaco.sm },
});

// Campo "Escola" — só aparece para a administração, que gerencia várias escolas.
export function campoEscola(usuario, instituicoes) {
  return {
    nome: 'instituicaoId',
    rotulo: 'Escola',
    tipo: 'opcoes',
    obrigatorio: true,
    oculto: usuario?.papel !== 'admin',
    opcoes: instituicoes.map((i) => ({ valor: i.id, rotulo: i.nome })),
  };
}
