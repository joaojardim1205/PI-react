import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Cores, Espaco, Raio, comAlfa, corPorPapel,
} from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import { useDados, useTurmasDoUsuario } from '../contextos/ContextoDados';
import { useToast } from '../contextos/ContextoToast';
import { CONJUNTOS, montarTabelas } from '../util/tabelasExportacao';
import { exportarTabelas, imprimirTabelas, FORMATOS } from '../util/exportar';
import Tela from '../componentes/Tela';
import Cartao, { Secao } from '../componentes/Cartao';
import Botao from '../componentes/Botao';
import { SeletorOpcao } from '../componentes/Seletores';

/**
 * Central de exportação: escolhe o que exportar (vários conjuntos), de quais turmas
 * e em qual formato. O arquivo sai pela folha de compartilhamento do sistema
 * (WhatsApp, e-mail, Drive, Planilhas, "Salvar em Arquivos"...).
 */
export default function TelaExportar() {
  const { usuario } = useAutenticacao();
  const dados = useDados();
  const { mostrarToast } = useToast();
  const turmas = useTurmasDoUsuario();
  const cor = corPorPapel(usuario?.papel);
  const [selecionados, setSelecionados] = useState(['boletim', 'notas']);
  const [turmaId, setTurmaId] = useState('todas');
  const [formato, setFormato] = useState('pdf');
  const [ocupado, setOcupado] = useState(false);

  const conjuntos = CONJUNTOS.filter((c) => usuario?.papel !== 'professor' || c.valor !== 'professores');
  const turmaIds = turmaId === 'todas' ? turmas.map((t) => t.id) : [turmaId];
  const nomeEscopo = turmaId === 'todas' ? (usuario?.papel === 'professor' ? 'Minhas turmas' : 'Todas as turmas') : turmas.find((t) => String(t.id) === String(turmaId))?.nome;

  const contagem = useMemo(() => {
    if (!selecionados.length) return 0;
    return montarTabelas(selecionados, dados, { turmaIds }).reduce((s, t) => s + t.linhas.length, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selecionados, dados, turmaId, turmas]);

  const alternar = (valor) => setSelecionados((lista) => (
    lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]
  ));

  const executar = async (comoImpressao = false) => {
    setOcupado(true);
    try {
      const ordem = CONJUNTOS.map((c) => c.valor).filter((v) => selecionados.includes(v));
      const tabelas = montarTabelas(ordem, dados, { turmaIds });
      const titulo = `Easy Class - ${nomeEscopo}`;
      const subtitulo = CONJUNTOS.filter((c) => selecionados.includes(c.valor)).map((c) => c.rotulo).join(', ');
      if (comoImpressao) await imprimirTabelas(tabelas, { titulo, subtitulo });
      else await exportarTabelas(tabelas, { formato, titulo, subtitulo });
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível exportar.', 'erro');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Tela
      titulo="Exportar dados"
      subtitulo="Gere arquivos para enviar, imprimir ou importar em outros sistemas"
      podeVoltar
      rodape={(
        <View style={e.rodape}>
          {formato === 'pdf' ? (
            <Botao icone="print-outline" variante="secundario" cor={cor} desabilitado={!selecionados.length || ocupado} aoPressionar={() => executar(true)} style={e.imprimir} />
          ) : null}
          <Botao
            titulo={selecionados.length ? `Exportar ${contagem} registro(s)` : 'Escolha o que exportar'}
            icone="share-outline"
            cor={cor}
            carregando={ocupado}
            desabilitado={!selecionados.length}
            aoPressionar={() => executar(false)}
            style={{ flex: 1 }}
          />
        </View>
      )}
    >
      <Secao titulo="1. O que exportar" acao={selecionados.length === conjuntos.length ? 'Limpar' : 'Tudo'} aoPressionarAcao={() => setSelecionados(selecionados.length === conjuntos.length ? [] : conjuntos.map((c) => c.valor))} />
      <View style={e.grade}>
        {conjuntos.map((c) => {
          const ativo = selecionados.includes(c.valor);
          return (
            <Pressable
              key={c.valor}
              onPress={() => alternar(c.valor)}
              style={[e.conjunto, ativo && { borderColor: cor, backgroundColor: comAlfa(cor, 0.06) }]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ativo }}
              accessibilityLabel={c.rotulo}
            >
              <View style={e.conjuntoTopo}>
                <Ionicons name={c.icone} size={22} color={ativo ? cor : Cores.textoClaro} />
                <Ionicons name={ativo ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={ativo ? cor : Cores.borda} />
              </View>
              <Text style={e.conjuntoTitulo}>{c.rotulo}</Text>
              <Text style={e.conjuntoDescricao} numberOfLines={2}>{c.descricao}</Text>
            </Pressable>
          );
        })}
      </View>

      <Secao titulo="2. De quais turmas" />
      <SeletorOpcao
        opcoes={[{ valor: 'todas', rotulo: usuario?.papel === 'professor' ? 'Minhas turmas' : 'Todas' }, ...turmas.map((t) => ({ valor: t.id, rotulo: t.nome }))]}
        valor={turmaId}
        aoSelecionar={setTurmaId}
        cor={cor}
        rolavel
      />

      <Secao titulo="3. Formato" />
      {FORMATOS.map((f) => {
        const ativo = formato === f.valor;
        return (
          <Cartao key={f.valor} aoPressionar={() => setFormato(f.valor)} style={[e.formato, ativo && { borderColor: cor }]} acessivel={f.rotulo}>
            <View style={[e.formatoIcone, { backgroundColor: comAlfa(cor, ativo ? 0.15 : 0.06) }]}>
              <Ionicons name={f.icone} size={22} color={cor} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={e.conjuntoTitulo}>{f.rotulo}</Text>
              <Text style={e.conjuntoDescricao}>{f.descricao}</Text>
            </View>
            <Ionicons name={ativo ? 'radio-button-on' : 'radio-button-off'} size={22} color={ativo ? cor : Cores.borda} />
          </Cartao>
        );
      })}
      <Text style={e.dica}>
        Dica: a planilha (CSV) abre direto no Excel, Google Planilhas ou Numbers. O JSON serve de backup ou para importar em outros sistemas escolares.
      </Text>
    </Tela>
  );
}

const e = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: Espaco.sm },
  conjunto: {
    width: '48.5%', padding: Espaco.md, borderRadius: Raio.lg, borderWidth: 1.5, borderColor: Cores.borda,
    backgroundColor: Cores.superficie,
  },
  conjuntoTopo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Espaco.sm },
  conjuntoTitulo: { fontSize: 15, fontWeight: '800', color: Cores.texto },
  conjuntoDescricao: { fontSize: 12, color: Cores.textoClaro, marginTop: 2, lineHeight: 16 },
  formato: {
    flexDirection: 'row', alignItems: 'center', gap: Espaco.md, borderWidth: 1.5, borderColor: 'transparent', paddingVertical: Espaco.md,
  },
  formatoIcone: { width: 42, height: 42, borderRadius: Raio.md, alignItems: 'center', justifyContent: 'center' },
  dica: { fontSize: 12, color: Cores.textoFraco, lineHeight: 17, textAlign: 'center' },
  rodape: { flexDirection: 'row', gap: Espaco.sm },
  imprimir: { width: 56, paddingHorizontal: 0 },
});
