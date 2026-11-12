import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { Cores, Espaco } from '../estilos/tema';
import { useDados, useTurmasDoUsuario } from '../contextos/ContextoDados';
import { useToast } from '../contextos/ContextoToast';
import { hojeISO } from '../util/datas';
import { TRIMESTRES } from '../util/desempenho';
import ModalFormulario from './ModalFormulario';
import Campo from './Campo';
import Botao from './Botao';
import { SeletorOpcao, SeletorData } from './Seletores';

const MODOS = { quantitativo: 'nota', qualitativo: 'menção', misto: 'nota e menção' };

// Trimestre provável pela data (fev–mai = 1º, jun–ago = 2º, set–dez = 3º).
const trimestreDaData = (iso) => {
  const mes = Number(String(iso).slice(5, 7));
  return mes <= 5 ? 1 : mes <= 8 ? 2 : 3;
};

/**
 * Cria ou edita uma avaliação. Sem `avaliacao` = nova; `turmaId` fixa a turma.
 * aoSalvar(avaliacaoSalva) é chamado depois de gravar.
 */
export default function FormularioAvaliacao({
  visivel, aoFechar, avaliacao, turmaId, aoSalvar,
}) {
  const { tiposAvaliacao, adicionarAvaliacao, atualizarAvaliacao } = useDados();
  const turmas = useTurmasDoUsuario();
  const { mostrarToast } = useToast();
  const [form, setForm] = useState({});
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!visivel) return;
    const hoje = hojeISO();
    setForm(avaliacao ? {
      titulo: avaliacao.titulo,
      turmaId: avaliacao.turmaId,
      tipo: avaliacao.tipo,
      data: avaliacao.data || hoje,
      trimestre: avaliacao.trimestre,
      peso: String(avaliacao.peso ?? 1).replace('.', ','),
      descricao: avaliacao.descricao,
    } : {
      titulo: '',
      turmaId: turmaId || turmas[0]?.id,
      tipo: tiposAvaliacao[0]?.id,
      data: hoje,
      trimestre: trimestreDaData(hoje),
      peso: '1',
      descricao: '',
    });
    setErro('');
    // Só reinicia ao abrir: atualizações de dados com a folha aberta não podem apagar o que foi digitado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visivel]);

  const definir = (campo) => (valor) => { setForm((f) => ({ ...f, [campo]: valor })); setErro(''); };
  const tipo = tiposAvaliacao.find((t) => String(t.id) === String(form.tipo));

  const salvar = async () => {
    const peso = Number(String(form.peso || '1').replace(',', '.'));
    if (!form.titulo?.trim()) { setErro('Dê um título para a avaliação.'); return; }
    if (!form.turmaId) { setErro('Escolha a turma.'); return; }
    if (!Number.isFinite(peso) || peso <= 0 || peso > 10) { setErro('O peso deve ser um número entre 0,1 e 10.'); return; }
    setSalvando(true);
    try {
      const dados = { ...form, titulo: form.titulo.trim(), descricao: form.descricao?.trim(), peso };
      const salva = avaliacao ? await atualizarAvaliacao(avaliacao.id, dados) : await adicionarAvaliacao(dados);
      mostrarToast(avaliacao ? 'Avaliação atualizada.' : 'Avaliação criada.');
      aoFechar();
      aoSalvar?.(salva);
    } catch (falha) {
      setErro(falha.message || 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <ModalFormulario
      visivel={visivel}
      aoFechar={aoFechar}
      titulo={avaliacao ? 'Editar avaliação' : 'Nova avaliação'}
      rodape={(
        <>
          {erro ? <Text style={e.erro}>{erro}</Text> : null}
          <Botao titulo={avaliacao ? 'Salvar alterações' : 'Criar avaliação'} icone="checkmark" carregando={salvando} aoPressionar={salvar} />
        </>
      )}
    >
      <Campo rotulo="Título *" valor={form.titulo} aoMudar={definir('titulo')} placeholder="Ex.: Prova de frações" />
      {!turmaId && !avaliacao ? (
        <SeletorOpcao
          rotulo="Turma *"
          opcoes={turmas.map((t) => ({ valor: t.id, rotulo: t.nome }))}
          valor={form.turmaId}
          aoSelecionar={definir('turmaId')}
          rolavel
        />
      ) : null}
      <SeletorOpcao
        rotulo="Tipo"
        opcoes={tiposAvaliacao.map((t) => ({ valor: t.id, rotulo: t.nome, icone: t.icone, cor: t.cor }))}
        valor={form.tipo}
        aoSelecionar={definir('tipo')}
      />
      {tipo ? <Text style={e.dica}>Este tipo é avaliado por {MODOS[tipo.modo] || 'nota'}.</Text> : null}
      <SeletorData
        rotulo="Data de aplicação"
        valor={form.data}
        aoMudar={(data) => setForm((f) => ({ ...f, data, trimestre: avaliacao ? f.trimestre : trimestreDaData(data) }))}
      />
      <SeletorOpcao
        rotulo="Trimestre"
        opcoes={TRIMESTRES.map((t) => ({ valor: t, rotulo: `${t}º` }))}
        valor={form.trimestre}
        aoSelecionar={definir('trimestre')}
      />
      <Campo
        rotulo="Peso na média"
        valor={form.peso}
        aoMudar={definir('peso')}
        tipoTeclado="decimal-pad"
        ajuda="Ex.: 2 faz esta avaliação valer o dobro de uma de peso 1."
      />
      <Campo rotulo="Descrição" valor={form.descricao} aoMudar={definir('descricao')} placeholder="Conteúdos cobrados, orientações..." multiline />
    </ModalFormulario>
  );
}

const e = StyleSheet.create({
  dica: { fontSize: 13, color: Cores.textoClaro, marginTop: -6, marginBottom: Espaco.md },
  erro: { color: Cores.perigo, fontSize: 14, fontWeight: '600', textAlign: 'center', marginBottom: Espaco.sm },
});
