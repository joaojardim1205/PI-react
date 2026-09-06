import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_PREFERENCIAS = 'easyclass:preferencias';
import { Cores, sombra, PaletaPersonalizada } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { ResultadoAvaliacao } from '../../modelos/Avaliacao';
import LayoutApp from '../../componentes/LayoutApp';
import Botao from '../../componentes/Botao';
import MencaoBadge from '../../componentes/MencaoBadge';
import PressavelAnimado from '../../componentes/PressavelAnimado';
import ModalFormulario from '../../componentes/ModalFormulario';
import Campo from '../../componentes/Campo';
import { SeletorCor } from '../../componentes/Seletores';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

export default function TelaResultadoAluno() {
  const router = useRouter();
  const { avaliacaoId, alunoId } = useLocalSearchParams();
  const {
    buscarAvaliacaoPorId, buscarResultadoPorAvaliacaoEAluno, buscarAlunoPorId,
    buscarTipoPorId, mencoes, salvarResultado, adicionarMencao,
  } = useDados();

  const avaliacao = buscarAvaliacaoPorId(avaliacaoId);
  const bruto = buscarResultadoPorAvaliacaoEAluno(avaliacaoId, alunoId);
  const aluno = buscarAlunoPorId(alunoId);
  const tipo = avaliacao ? buscarTipoPorId(avaliacao.tipo) : null;

  const resultado = useMemo(() => (bruto ? new ResultadoAvaliacao(bruto) : new ResultadoAvaliacao({ avaliacaoId, alunoId })), [bruto, avaliacaoId, alunoId]);

  const modo = avaliacao?.modo || 'quantitativo';
  const mostrarNota = modo !== 'qualitativo';
  const mostrarMencao = modo !== 'quantitativo';

  const totalQuestoes = avaliacao?.questoes?.length || 0;

  // estados editáveis
  const [nota, setNota] = useState(String(resultado.obterNota10()));
  const [mencaoSel, setMencaoSel] = useState(resultado.obterMencao());
  const [faltas, setFaltas] = useState(String(resultado.faltas || 0));
  const [observacao, setObservacao] = useState(resultado.observacao || '');
  const [respostas, setRespostas] = useState(() => (
    Array.from({ length: totalQuestoes }, (_, i) => Boolean(resultado.respostas?.[i]))
  ));
  const [salvo, setSalvo] = useState(false);
  const [popupSair, setPopupSair] = useState(false);
  const [modalMencao, setModalMencao] = useState(false);
  const [novaMencao, setNovaMencao] = useState({ codigo: '', nome: '', cor: PaletaPersonalizada[4] });
  const [erroMencao, setErroMencao] = useState('');
  const [erroSalvar, setErroSalvar] = useState('');
  const [sujo, setSujo] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const marcar = (setter) => (v) => { setter(v); setSalvo(false); setSujo(true); };

  // Pré-preenche a observação automática ao abrir, se a preferência estiver ligada
  // e ainda não houver observação salva para este resultado.
  useEffect(() => {
    if (resultado.observacao) return;
    AsyncStorage.getItem(CHAVE_PREFERENCIAS)
      .then((salvas) => {
        const prefs = salvas ? JSON.parse(salvas) : {};
        const obsAuto = prefs.obsAuto === undefined ? true : prefs.obsAuto;
        if (obsAuto) setObservacao(resultado.gerarObservacaoAutomatica(aluno?.nome || 'O aluno'));
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avaliacaoId, alunoId]);

  const alternarResposta = (indice) => {
    setRespostas((atual) => atual.map((v, i) => (i === indice ? !v : v)));
    setSalvo(false);
    setSujo(true);
  };

  const tentarVoltar = useCallback(() => {
    if (sujo && !salvo) setPopupSair(true);
    else router.back();
  }, [sujo, salvo, router]);

  if (!avaliacao || !aluno) {
    return (
      <LayoutApp titulo="Resultado" podeVoltar>
        <View style={e.vazio}>
          <Ionicons name="alert-circle-outline" size={48} color={Cores.textoClaro} />
          <Text style={e.vazioTexto}>Resultado não encontrado para este aluno.</Text>
        </View>
      </LayoutApp>
    );
  }

  const notaNum = Math.max(0, Math.min(10, parseFloat(String(nota).replace(',', '.')) || 0));
  const defMencao = mencoes.find(m => m.codigo === mencaoSel);
  const corNota = notaNum >= 6 ? Cores.primaria : Cores.coral;

  const salvar = async () => {
    setSalvando(true);
    try {
      setErroSalvar('');
      await salvarResultado(avaliacaoId, alunoId, {
        notaManual: mostrarNota ? notaNum : null,
        mencao: mostrarMencao ? mencaoSel : null,
        faltas: parseInt(faltas, 10) || 0,
        observacao,
        respostas: totalQuestoes > 0 ? respostas : undefined,
      });
      setSalvo(true);
      setSujo(false);
      setTimeout(() => setSalvo(false), 2500);
    } catch (falha) {
      setSalvo(false);
      setErroSalvar(falha.message || 'Não foi possível salvar o resultado.');
    } finally {
      setSalvando(false);
    }
  };

  const regenerar = () => {
    setObservacao(resultado.gerarObservacaoAutomatica(aluno.nome));
    setSalvo(false);
    setSujo(true);
  };

  // ao escolher uma menção, sincroniza a nota para o meio da faixa (se quantitativo)
  const escolherMencao = (m) => {
    setMencaoSel(m.codigo);
    if (mostrarNota) {
      const media = ((Number(m.notaMin) + Number(m.notaMax)) / 2).toFixed(1);
      setNota(media);
    }
    setSalvo(false);
    setSujo(true);
  };

  const criarMencao = async () => {
    const cod = novaMencao.codigo.trim().toUpperCase();
    if (!cod || !novaMencao.nome.trim()) { setErroMencao('Preencha o código e o nome.'); return; }
    if (mencoes.some(m => m.codigo === cod)) { setErroMencao('Já existe uma menção com esse código.'); return; }
    try {
      setErroMencao('');
      await adicionarMencao({ codigo: cod, nome: novaMencao.nome.trim(), cor: novaMencao.cor, notaMin: 0, notaMax: 10 });
      setMencaoSel(cod);
      setNovaMencao({ codigo: '', nome: '', cor: PaletaPersonalizada[4] });
      setModalMencao(false);
      setSujo(true);
    } catch (falha) {
      setErroMencao(falha.message || 'Não foi possível criar a menção.');
    }
  };

  return (
    <LayoutApp
      titulo={aluno.nome}
      subtitulo={`${avaliacao.titulo} · ${tipo?.nome || avaliacao.disciplina}`}
      podeVoltar
      onVoltarPersonalizado={tentarVoltar}
    >
      {/* RESUMO */}
      <View style={e.resumo}>
        <View style={e.resumoEsq}>
          <Text style={e.resumoRotulo}>Matrícula</Text>
          <Text style={e.resumoValor}>{aluno.matricula}</Text>
          {totalQuestoes > 0 && (
            <>
              <Text style={[e.resumoRotulo, { marginTop: 10 }]}>Acertos</Text>
              <Text style={e.resumoValor}>{respostas.filter(Boolean).length} / {totalQuestoes}</Text>
            </>
          )}
        </View>
        <View style={e.resumoDir}>
          {mostrarNota && (
            <View style={[e.notaCirculo, { borderColor: corNota }]}>
              <Text style={[e.notaCirculoTexto, { color: corNota }]}>{notaNum.toFixed(1)}</Text>
              <Text style={e.notaCirculoLegenda}>nota</Text>
            </View>
          )}
          {mostrarMencao && mencaoSel && (
            <MencaoBadge codigo={mencaoSel} cor={defMencao?.cor || Cores.roxo} tamanho="grande" />
          )}
        </View>
      </View>

      {/* MOLDAR NOTA */}
      {mostrarNota && (
        <View style={e.cartao}>
          <Text style={e.cartaoTitulo}>
            <Ionicons name="calculator-outline" size={16} color={Cores.primaria} /> Nota quantitativa
          </Text>
          <Text style={e.cartaoDescricao}>Defina livremente a nota de 0 a 10. Use os botões ou digite.</Text>
          <View style={e.linhaNota}>
            <TouchableOpacity style={e.passo} onPress={() => marcar(setNota)(Math.max(0, notaNum - 0.5).toFixed(1))}>
              <Ionicons name="remove" size={22} color={Cores.primaria} />
            </TouchableOpacity>
            <TextInput
              style={[e.inputNota, Platform.OS === 'web' && { outlineStyle: 'none' }]}
              value={String(nota)}
              onChangeText={marcar(setNota)}
              keyboardType="decimal-pad"
              maxLength={4}
              textAlign="center"
            />
            <TouchableOpacity style={e.passo} onPress={() => marcar(setNota)(Math.min(10, notaNum + 0.5).toFixed(1))}>
              <Ionicons name="add" size={22} color={Cores.primaria} />
            </TouchableOpacity>
          </View>
          {/* barra de progresso */}
          <View style={e.barraFundo}>
            <View style={[e.barraPreenche, { width: `${notaNum * 10}%`, backgroundColor: corNota }]} />
          </View>
        </View>
      )}

      {/* MOLDAR MENÇÃO */}
      {mostrarMencao && (
        <View style={e.cartao}>
          <View style={e.linhaCartaoTitulo}>
            <Text style={e.cartaoTitulo}>
              <Ionicons name="ribbon-outline" size={16} color={Cores.primaria} /> Menção qualitativa
            </Text>
            <TouchableOpacity onPress={() => { setErroMencao(''); setModalMencao(true); }}>
              <Text style={e.adicionarMencao}>+ Nova</Text>
            </TouchableOpacity>
          </View>
          <Text style={e.cartaoDescricao}>Selecione a menção que melhor representa o desenvolvimento do aluno.</Text>
          <View style={e.gradeMencoes}>
            {mencoes.map((m) => {
              const ativo = mencaoSel === m.codigo;
              return (
                <PressavelAnimado
                  key={m.codigo}
                  style={[e.mencaoOpcao, { borderColor: m.cor }, ativo && { backgroundColor: m.cor }]}
                  onPress={() => escolherMencao(m)}
                  escala={0.96}
                >
                  <Text style={[e.mencaoCodigo, { color: ativo ? Cores.branco : m.cor }]}>{m.codigo}</Text>
                  <Text style={[e.mencaoNome, { color: ativo ? Cores.branco : Cores.texto }]} numberOfLines={1}>{m.nome}</Text>
                </PressavelAnimado>
              );
            })}
          </View>
        </View>
      )}

      {/* FALTAS */}
      <View style={e.cartao}>
        <Text style={e.cartaoTitulo}>
          <Ionicons name="calendar-outline" size={16} color={Cores.primaria} /> Faltas
        </Text>
        <View style={e.linhaNota}>
          <TouchableOpacity style={e.passo} onPress={() => marcar(setFaltas)(String(Math.max(0, (parseInt(faltas, 10) || 0) - 1)))}>
            <Ionicons name="remove" size={22} color={Cores.primaria} />
          </TouchableOpacity>
          <TextInput
            style={[e.inputNota, Platform.OS === 'web' && { outlineStyle: 'none' }]}
            value={String(faltas)}
            onChangeText={marcar(setFaltas)}
            keyboardType="number-pad"
            maxLength={3}
            textAlign="center"
          />
          <TouchableOpacity style={e.passo} onPress={() => marcar(setFaltas)(String((parseInt(faltas, 10) || 0) + 1))}>
            <Ionicons name="add" size={22} color={Cores.primaria} />
          </TouchableOpacity>
        </View>
      </View>

      {/* DESEMPENHO POR QUESTÃO */}
      {totalQuestoes > 0 && (
        <>
          <Text style={e.secaoTitulo}>Desempenho por questão</Text>
          <Text style={e.dicaQuestoes}>Toque em uma questão para marcar certo ou errado.</Text>
          <View style={e.listaQuestoes}>
            {avaliacao.questoes.map((q, idx) => {
              const correta = respostas[idx];
              return (
                <TouchableOpacity key={q.id} style={e.linhaQuestao} onPress={() => alternarResposta(idx)} activeOpacity={0.7}>
                  <Text style={e.qNumero}>{String(idx + 1).padStart(2, '0')}</Text>
                  <Text style={e.qTexto} numberOfLines={2}>{q.enunciado}</Text>
                  <View style={[e.qStatus, { backgroundColor: correta ? Cores.verde : Cores.coral }]}>
                    <Ionicons name={correta ? 'checkmark' : 'close'} size={16} color={Cores.branco} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      )}

      {/* OBSERVAÇÃO HUMANIZADA */}
      <View style={e.cartao}>
        <Text style={e.cartaoTitulo}>
          <Ionicons name="chatbubbles-outline" size={16} color={Cores.primaria} /> Observação do aluno
        </Text>
        <Text style={e.cartaoDescricao}>
          Edite para personalizar — a essência da avaliação humanizada.
        </Text>
        <TextInput
          style={[e.textarea, Platform.OS === 'web' && { outlineStyle: 'none' }]}
          value={observacao}
          onChangeText={marcar(setObservacao)}
          multiline
          textAlignVertical="top"
          placeholder="Escreva a observação do aluno..."
          placeholderTextColor={Cores.textoClaro}
        />
        <View style={e.obsAcoes}>
          <Botao titulo="Regenerar" variante="contorno" icone="refresh-outline" aoPressionar={regenerar} style={{ flex: 1 }} />
        </View>
      </View>

      {/* SALVAR TUDO */}
      <Botao
        titulo="Salvar resultado"
        icone="save-outline"
        variante="sucesso"
        aoPressionar={salvar}
        carregando={salvando}
        style={{ marginTop: 18 }}
      />
      {erroSalvar ? <Text style={e.erroSalvar}>{erroSalvar}</Text> : null}
      {salvo && (
        <View style={e.salvoAviso}>
          <Ionicons name="checkmark-circle" size={16} color={Cores.verde} />
          <Text style={e.salvoTexto}>Resultado salvo com sucesso!</Text>
        </View>
      )}

      {/* MODAL NOVA MENÇÃO */}
      <ModalFormulario visivel={modalMencao} aoFechar={() => setModalMencao(false)} titulo="Nova menção">
        <View style={[e.previaMencao]}>
          <MencaoBadge codigo={novaMencao.codigo || '??'} cor={novaMencao.cor} tamanho="grande" />
          <Text style={e.previaMencaoNome}>{novaMencao.nome || 'Nome da menção'}</Text>
        </View>
        <Campo rotulo="Código (sigla)" valor={novaMencao.codigo} aoMudar={(v) => setNovaMencao(p => ({ ...p, codigo: v }))} placeholder="Ex: PD" />
        <Campo rotulo="Nome completo" valor={novaMencao.nome} aoMudar={(v) => setNovaMencao(p => ({ ...p, nome: v }))} placeholder="Ex: Plenamente Desenvolvido" />
        <SeletorCor valor={novaMencao.cor} aoSelecionar={(c) => setNovaMencao(p => ({ ...p, cor: c }))} />
        {erroMencao ? <Text style={e.erro}>{erroMencao}</Text> : null}
        <View style={e.obsAcoes}>
          <Botao titulo="Cancelar" variante="contorno" aoPressionar={() => setModalMencao(false)} style={{ flex: 1 }} />
          <Botao titulo="Criar" aoPressionar={criarMencao} cor={novaMencao.cor} style={{ flex: 1 }} />
        </View>
      </ModalFormulario>

      <PopupConfirmacao
        visivel={popupSair}
        mensagem="Quer mesmo sair sem salvar?"
        aoConfirmar={() => { setPopupSair(false); router.back(); }}
        aoCancelar={() => setPopupSair(false)}
      />
    </LayoutApp>
  );
}

const e = StyleSheet.create({
  resumo: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Cores.fundo, borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(3), marginBottom: 16,
  },
  resumoEsq: { flex: 1 },
  resumoRotulo: { fontSize: 11, color: Cores.textoClaro, fontWeight: '700', textTransform: 'uppercase' },
  resumoValor: { fontSize: 18, color: Cores.texto, fontWeight: '800', marginTop: 2 },
  resumoDir: { alignItems: 'center', gap: 10 },
  notaCirculo: {
    width: 76, height: 76, borderRadius: 38, borderWidth: 4,
    justifyContent: 'center', alignItems: 'center', backgroundColor: Cores.fundo,
  },
  notaCirculoTexto: { fontSize: 24, fontWeight: '900' },
  notaCirculoLegenda: { fontSize: 10, color: Cores.textoClaro, fontWeight: '700', textTransform: 'uppercase' },
  cartao: {
    backgroundColor: Cores.fundo, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(2), marginBottom: 16,
  },
  linhaCartaoTitulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cartaoTitulo: { fontSize: 15, fontWeight: '800', color: Cores.primaria, marginBottom: 4 },
  cartaoDescricao: { fontSize: 12, color: Cores.textoClaro, marginBottom: 12, lineHeight: 17 },
  adicionarMencao: { fontSize: 12, fontWeight: '800', color: Cores.azul },
  linhaNota: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  passo: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: Cores.fundoCartao,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: Cores.bordaSuave,
  },
  inputNota: {
    width: 90, fontSize: 28, fontWeight: '900', color: Cores.texto,
    backgroundColor: Cores.fundoInput, borderRadius: 12, paddingVertical: 6,
  },
  barraFundo: { height: 8, backgroundColor: Cores.fundoInput, borderRadius: 4, marginTop: 16, overflow: 'hidden' },
  barraPreenche: { height: 8, borderRadius: 4 },
  gradeMencoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mencaoOpcao: {
    flexGrow: 1, minWidth: '47%', borderRadius: 12, borderWidth: 2,
    paddingVertical: 12, paddingHorizontal: 12, alignItems: 'center', backgroundColor: Cores.fundo,
  },
  mencaoCodigo: { fontSize: 20, fontWeight: '900' },
  mencaoNome: { fontSize: 11, fontWeight: '700', marginTop: 2, textAlign: 'center' },
  secaoTitulo: { fontSize: 16, fontWeight: '800', color: Cores.primaria, marginBottom: 2 },
  dicaQuestoes: { fontSize: 11, color: Cores.textoClaro, marginBottom: 10 },
  listaQuestoes: { gap: 8, marginBottom: 16 },
  linhaQuestao: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Cores.fundo, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: Cores.bordaSuave,
  },
  qNumero: { fontSize: 13, fontWeight: '800', color: Cores.textoClaro },
  qTexto: { flex: 1, fontSize: 13, color: Cores.texto },
  qStatus: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  textarea: {
    minHeight: 130, backgroundColor: Cores.fundoInput, borderRadius: 12,
    padding: 14, fontSize: 14, color: Cores.texto, lineHeight: 20,
  },
  obsAcoes: { flexDirection: 'row', gap: 10, marginTop: 12 },
  salvoAviso: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: 12 },
  salvoTexto: { color: Cores.verde, fontWeight: '700', fontSize: 13 },
  erroSalvar: { color: Cores.coral, fontSize: 12, textAlign: 'center', marginTop: 10 },
  previaMencao: { alignItems: 'center', gap: 10, marginBottom: 14, backgroundColor: Cores.fundoCartao, borderRadius: 12, padding: 16 },
  previaMencaoNome: { fontSize: 14, fontWeight: '700', color: Cores.texto },
  erro: { color: Cores.coral, fontSize: 12, marginBottom: 6 },
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  vazioTexto: { color: Cores.textoClaro, marginTop: 10, fontSize: 14, textAlign: 'center' },
});
