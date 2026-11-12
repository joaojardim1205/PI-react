import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Cores, Espaco, corPorPapel } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import { useDados } from '../contextos/ContextoDados';
import { useToast } from '../contextos/ContextoToast';
import { formatarNota } from '../util/desempenho';
import Tela from '../componentes/Tela';
import { Secao } from '../componentes/Cartao';
import Abas from '../componentes/Abas';
import LinhaLista from '../componentes/LinhaLista';
import Campo from '../componentes/Campo';
import Botao from '../componentes/Botao';
import EstadoVazio from '../componentes/EstadoVazio';
import MencaoBadge from '../componentes/MencaoBadge';
import ModalFormulario from '../componentes/ModalFormulario';
import PopupConfirmacao from '../componentes/PopupConfirmacao';
import { SeletorOpcao, SeletorCor, SeletorIcone } from '../componentes/Seletores';
import { idsIguais } from '../util/ids';

const MODOS = [
  { valor: 'quantitativo', rotulo: 'Nota (0–10)' },
  { valor: 'qualitativo', rotulo: 'Menção' },
  { valor: 'misto', rotulo: 'Nota e menção' },
];
const lerNumero = (texto) => Number(String(texto).replace(',', '.'));

/**
 * Régua de avaliação da escola: tipos de avaliação (prova, trabalho...) e escala
 * de menções (ND/ED/D/PD...). A faixa de nota de cada menção é usada para sugerir
 * a menção automaticamente a partir da nota.
 */
export default function TelaTiposAvaliacao() {
  const { usuario } = useAutenticacao();
  const { mostrarToast } = useToast();
  const {
    tiposAvaliacao, mencoes, instituicoes,
    adicionarTipoAvaliacao, atualizarTipoAvaliacao, removerTipoAvaliacao,
    adicionarMencao, atualizarMencao, removerMencao,
  } = useDados();
  const ehAdmin = usuario?.papel === 'admin';
  const cor = corPorPapel(usuario?.papel);
  const [aba, setAba] = useState('tipos');
  const [escola, setEscola] = useState(usuario?.instituicaoId || instituicoes[0]?.id);
  const [tipo, setTipo] = useState(null);
  const [mencao, setMencao] = useState(null);
  const [excluir, setExcluir] = useState(null); // { tipo: 'tipo'|'mencao', item }
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  // O admin enxerga todas as escolas; filtra pela escolhida para não misturar réguas.
  const daEscola = (item) => !ehAdmin || idsIguais(item.instituicaoId, escola);
  const tipos = tiposAvaliacao.filter(daEscola);
  const escala = mencoes.filter(daEscola).sort((a, b) => a.notaMin - b.notaMin);

  const executar = async (acao, mensagem, fechar) => {
    setSalvando(true);
    try {
      await acao();
      mostrarToast(mensagem);
      fechar();
    } catch (falha) {
      setErro(falha.message || 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  const salvarTipo = () => {
    if (!tipo.nome.trim()) { setErro('Dê um nome ao tipo.'); return; }
    const dados = { ...tipo, nome: tipo.nome.trim(), descricao: tipo.descricao?.trim(), instituicaoId: escola };
    executar(
      () => (tipo.id ? atualizarTipoAvaliacao(tipo.id, dados) : adicionarTipoAvaliacao(dados)),
      tipo.id ? 'Tipo atualizado.' : 'Tipo criado.',
      () => setTipo(null)
    );
  };

  const salvarMencao = () => {
    const codigo = mencao.codigo.trim().toUpperCase();
    const notaMin = lerNumero(mencao.notaMin);
    const notaMax = lerNumero(mencao.notaMax);
    if (!codigo || !mencao.nome.trim()) { setErro('Preencha o código e o nome.'); return; }
    if (escala.some((m) => m.codigo === codigo && !idsIguais(m.id, mencao.id))) { setErro('Já existe uma menção com esse código.'); return; }
    if (![notaMin, notaMax].every(Number.isFinite) || notaMin < 0 || notaMax > 10 || notaMin > notaMax) {
      setErro('A faixa deve estar entre 0 e 10, com o mínimo menor que o máximo.');
      return;
    }
    const dados = { ...mencao, codigo, nome: mencao.nome.trim(), notaMin, notaMax, instituicaoId: escola };
    executar(
      () => (mencao.id ? atualizarMencao(mencao.id, dados) : adicionarMencao(dados)),
      mencao.id ? 'Menção atualizada.' : 'Menção criada.',
      () => setMencao(null)
    );
  };

  const abrirTipo = (item) => { setErro(''); setTipo(item ? { ...item } : { nome: '', icone: 'document-text-outline', cor: Cores.azul, modo: 'quantitativo', descricao: '' }); };
  const abrirMencao = (item) => {
    setErro('');
    setMencao(item
      ? { ...item, notaMin: formatarNota(item.notaMin), notaMax: formatarNota(item.notaMax) }
      : { codigo: '', nome: '', cor: Cores.roxo, notaMin: '0', notaMax: '10' });
  };

  return (
    <Tela
      titulo="Régua de avaliação"
      subtitulo="Tipos de avaliação e escala de menções"
      podeVoltar
      acoes={[{ icone: 'add', rotulo: aba === 'tipos' ? 'Novo tipo' : 'Nova menção', aoPressionar: () => (aba === 'tipos' ? abrirTipo(null) : abrirMencao(null)) }]}
    >
      {ehAdmin ? (
        <SeletorOpcao rotulo="Escola" opcoes={instituicoes.map((i) => ({ valor: i.id, rotulo: i.nome }))} valor={escola} aoSelecionar={setEscola} cor={cor} rolavel />
      ) : null}
      <Abas
        abas={[{ valor: 'tipos', rotulo: 'Tipos', contagem: tipos.length }, { valor: 'mencoes', rotulo: 'Menções', contagem: escala.length }]}
        valor={aba}
        aoMudar={setAba}
      />

      {aba === 'tipos' ? (
        tipos.length === 0 ? (
          <EstadoVazio icone="ribbon-outline" titulo="Nenhum tipo de avaliação" acao={{ titulo: 'Criar tipo', icone: 'add', aoPressionar: () => abrirTipo(null) }} />
        ) : tipos.map((t) => (
          <LinhaLista
            key={t.id}
            icone={t.icone}
            cor={t.cor}
            titulo={t.nome}
            subtitulo={MODOS.find((m) => m.valor === t.modo)?.rotulo}
            detalhe={t.removivel ? t.descricao : 'Tipo padrão da escola'}
            aoPressionar={() => abrirTipo(t)}
          />
        ))
      ) : (
        <>
          <Text style={e.dica}>A menção é sugerida pela faixa de nota. Ex.: 6 a 8,4 = “D”.</Text>
          {escala.length === 0 ? (
            <EstadoVazio icone="ribbon-outline" titulo="Escala vazia" acao={{ titulo: 'Criar menção', icone: 'add', aoPressionar: () => abrirMencao(null) }} />
          ) : escala.map((m) => (
            <LinhaLista
              key={m.id}
              semAvatar
              titulo={m.nome}
              subtitulo={`Nota de ${formatarNota(m.notaMin)} a ${formatarNota(m.notaMax)}`}
              direita={<MencaoBadge codigo={m.codigo} cor={m.cor} grande />}
              aoPressionar={() => abrirMencao(m)}
            />
          ))}
        </>
      )}

      <ModalFormulario
        visivel={Boolean(tipo)}
        aoFechar={() => setTipo(null)}
        titulo={tipo?.id ? 'Editar tipo' : 'Novo tipo de avaliação'}
        rodape={(
          <View style={{ gap: Espaco.xs }}>
            {erro ? <Text style={e.erro}>{erro}</Text> : null}
            <Botao titulo="Salvar" icone="checkmark" cor={cor} carregando={salvando} aoPressionar={salvarTipo} />
            {tipo?.id && tipo.removivel ? <Botao titulo="Excluir tipo" icone="trash-outline" variante="fantasma" cor={Cores.perigo} aoPressionar={() => { setExcluir({ tipo: 'tipo', item: tipo }); setTipo(null); }} /> : null}
          </View>
        )}
      >
        {tipo ? (
          <>
            <Campo rotulo="Nome *" valor={tipo.nome} aoMudar={(v) => setTipo((t) => ({ ...t, nome: v }))} placeholder="Ex.: Seminário" />
            <SeletorOpcao rotulo="Como é avaliado" opcoes={MODOS} valor={tipo.modo} aoSelecionar={(v) => setTipo((t) => ({ ...t, modo: v }))} cor={cor} />
            <SeletorIcone valor={tipo.icone} aoSelecionar={(v) => setTipo((t) => ({ ...t, icone: v }))} cor={tipo.cor} />
            <SeletorCor valor={tipo.cor} aoSelecionar={(v) => setTipo((t) => ({ ...t, cor: v }))} />
            <Campo rotulo="Descrição" valor={tipo.descricao} aoMudar={(v) => setTipo((t) => ({ ...t, descricao: v }))} multiline />
          </>
        ) : null}
      </ModalFormulario>

      <ModalFormulario
        visivel={Boolean(mencao)}
        aoFechar={() => setMencao(null)}
        titulo={mencao?.id ? 'Editar menção' : 'Nova menção'}
        rodape={(
          <View style={{ gap: Espaco.xs }}>
            {erro ? <Text style={e.erro}>{erro}</Text> : null}
            <Botao titulo="Salvar" icone="checkmark" cor={cor} carregando={salvando} aoPressionar={salvarMencao} />
            {mencao?.id ? <Botao titulo="Excluir menção" icone="trash-outline" variante="fantasma" cor={Cores.perigo} aoPressionar={() => { setExcluir({ tipo: 'mencao', item: mencao }); setMencao(null); }} /> : null}
          </View>
        )}
      >
        {mencao ? (
          <>
            <View style={e.linha}>
              <Campo rotulo="Código *" valor={mencao.codigo} aoMudar={(v) => setMencao((m) => ({ ...m, codigo: v }))} placeholder="PD" autoCapitalize="characters" maxLength={10} style={{ width: 100 }} />
              <Campo rotulo="Nome *" valor={mencao.nome} aoMudar={(v) => setMencao((m) => ({ ...m, nome: v }))} placeholder="Plenamente desenvolvido" style={{ flex: 1 }} />
            </View>
            <Secao titulo="Faixa de nota" style={{ marginTop: 0, marginBottom: Espaco.sm }} />
            <View style={e.linha}>
              <Campo rotulo="De" valor={mencao.notaMin} aoMudar={(v) => setMencao((m) => ({ ...m, notaMin: v }))} tipoTeclado="decimal-pad" style={{ flex: 1 }} />
              <Campo rotulo="Até" valor={mencao.notaMax} aoMudar={(v) => setMencao((m) => ({ ...m, notaMax: v }))} tipoTeclado="decimal-pad" style={{ flex: 1 }} />
            </View>
            <SeletorCor valor={mencao.cor} aoSelecionar={(v) => setMencao((m) => ({ ...m, cor: v }))} />
          </>
        ) : null}
      </ModalFormulario>

      <PopupConfirmacao
        visivel={Boolean(excluir)}
        titulo={excluir?.tipo === 'tipo' ? 'Excluir tipo de avaliação?' : 'Excluir menção?'}
        mensagem={excluir?.tipo === 'tipo' ? 'As avaliações deste tipo ficarão sem tipo.' : 'Notas já lançadas com esta menção mantêm o código.'}
        textoConfirmar="Excluir"
        perigo
        aoCancelar={() => setExcluir(null)}
        aoConfirmar={async () => {
          try {
            if (excluir.tipo === 'tipo') await removerTipoAvaliacao(excluir.item.id);
            else await removerMencao(excluir.item.id);
            mostrarToast('Excluído.');
          } catch (falha) {
            mostrarToast(falha.message, 'erro');
          }
          setExcluir(null);
        }}
      />
    </Tela>
  );
}

const e = StyleSheet.create({
  dica: { fontSize: 13, color: Cores.textoClaro },
  linha: { flexDirection: 'row', gap: Espaco.sm },
  erro: { color: Cores.perigo, fontSize: 14, fontWeight: '600', textAlign: 'center', marginBottom: Espaco.sm },
});
