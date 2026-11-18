import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Cores, Espaco, Raio, comAlfa, corPorPapel } from '../../estilos/tema';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados, useTurmasDoUsuario } from '../../contextos/ContextoDados';
import { useToast } from '../../contextos/ContextoToast';
import { hojeISO, formatarDataCurta, descreverPrazo, diasAte } from '../../util/datas';
import Tela from '../../componentes/Tela';
import Cartao, { Secao } from '../../componentes/Cartao';
import Estatistica, { GradeEstatisticas } from '../../componentes/Estatistica';
import LinhaLista from '../../componentes/LinhaLista';
import EstadoVazio from '../../componentes/EstadoVazio';
import Botao from '../../componentes/Botao';
import Campo from '../../componentes/Campo';
import ModalFormulario from '../../componentes/ModalFormulario';
import FormularioAvaliacao from '../../componentes/FormularioAvaliacao';
import BannerPainel from '../../componentes/BannerPainel';
import Atalhos from '../../componentes/Atalhos';
import { idsIguais } from '../../util/ids';
import { FUNCOES } from '../../util/funcoes';

/**
 * Início do professor: resumo do dia, atalhos para as funções, as turmas
 * (chamada e boletim) e o que precisa de atenção (correções, avaliações chegando).
 */
export default function TelaInicioProfessor() {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const { alunos, avaliacoes, resultados, frequencias, adicionarTurma } = useDados();
  const { mostrarToast } = useToast();
  const turmas = useTurmasDoUsuario();
  const [novaAvaliacao, setNovaAvaliacao] = useState(false);
  const [novaTurma, setNovaTurma] = useState(null);
  const [salvandoTurma, setSalvandoTurma] = useState(false);
  const hoje = hojeISO();

  const resumo = useMemo(() => {
    const idsTurmas = turmas.map((t) => t.id);
    const daTurma = (id) => idsTurmas.some((t) => idsIguais(t, id));
    const alunosPorTurma = (id) => alunos.filter((a) => idsIguais(a.turmaId, id)).length;
    const minhas = avaliacoes.filter((a) => daTurma(a.turmaId));

    const pendentes = minhas
      .filter((a) => (diasAte(a.data) ?? 0) <= 0)
      .map((a) => {
        const total = alunosPorTurma(a.turmaId);
        const lancadas = resultados.filter((r) => idsIguais(r.avaliacaoId, a.id)).length;
        return { avaliacao: a, faltam: Math.max(0, total - lancadas), total };
      })
      .filter((p) => p.faltam > 0)
      .sort((a, b) => String(a.avaliacao.data).localeCompare(String(b.avaliacao.data)));

    const proximas = minhas
      .filter((a) => { const d = diasAte(a.data); return d !== null && d > 0 && d <= 14; })
      .sort((a, b) => String(a.data).localeCompare(String(b.data)));

    const chamadaFeita = (turmaId) => frequencias.some((f) => idsIguais(f.turmaId, turmaId) && f.data === hoje);

    return {
      totalAlunos: alunos.filter((a) => daTurma(a.turmaId)).length,
      pendentes,
      proximas,
      alunosPorTurma,
      chamadaFeita,
      correcoesPendentes: pendentes.reduce((soma, p) => soma + p.faltam, 0),
    };
  }, [turmas, alunos, avaliacoes, resultados, frequencias, hoje]);

  const nomeTurma = (id) => turmas.find((t) => idsIguais(t.id, id))?.nome || '';
  const primeiroNome = usuario?.nome?.split(' ')[0] || '';
  const chamadasPendentes = turmas.filter((t) => !resumo.chamadaFeita(t.id)).length;
  const pendencias = [
    chamadasPendentes && `${chamadasPendentes} chamada(s) para hoje`,
    resumo.correcoesPendentes && `${resumo.correcoesPendentes} nota(s) a lançar`,
  ].filter(Boolean);
  const ir = (funcao, extra) => ({ ...funcao, ...extra, aoPressionar: () => router.navigate(funcao.rota) });

  const criarTurma = async () => {
    if (!novaTurma?.nome?.trim()) return;
    setSalvandoTurma(true);
    try {
      const criada = await adicionarTurma({ nome: novaTurma.nome.trim(), serie: novaTurma.serie?.trim(), periodo: novaTurma.periodo?.trim() });
      setNovaTurma(null);
      mostrarToast('Turma criada.');
      router.navigate(`/professor/turma/${criada.id}`);
    } catch (erro) {
      mostrarToast(erro.message || 'Não foi possível criar a turma.', 'erro');
    } finally {
      setSalvandoTurma(false);
    }
  };

  return (
    <Tela
      titulo="Início"
      subtitulo={formatarDataCurta(hoje).replace(/^./, (c) => c.toUpperCase())}
      acoes={[{ icone: 'add', rotulo: 'Nova avaliação', aoPressionar: () => setNovaAvaliacao(true) }]}
      logo
    >
      <BannerPainel
        papel="professor"
        cor={corPorPapel(usuario?.papel)}
        titulo={`Olá, ${primeiroNome}!`}
        mensagem={pendencias.length ? `Hoje: ${pendencias.join(' · ')}.` : 'Tudo em dia por aqui. Boa aula!'}
      />

      <GradeEstatisticas>
        <Estatistica icone="easel-outline" valor={turmas.length} rotulo="Turmas" />
        <Estatistica icone="people-outline" valor={resumo.totalAlunos} rotulo="Alunos" cor={Cores.azul} />
        <Estatistica icone="create-outline" valor={resumo.correcoesPendentes} rotulo="A corrigir" cor={resumo.correcoesPendentes ? Cores.alerta : Cores.sucesso} />
      </GradeEstatisticas>

      <Secao titulo="Acesso rápido" />
      <Atalhos
        itens={[
          { titulo: 'Nova avaliação', icone: 'add-circle', cor: Cores.verde, aoPressionar: () => setNovaAvaliacao(true) },
          ir(FUNCOES.agenda, { contador: resumo.proximas.length || undefined, rotuloContador: 'avaliação(ões) em breve' }),
          ir(FUNCOES.meusAlunos),
          ir(FUNCOES.reguaProfessor),
          ir(FUNCOES.colegas),
          ir(FUNCOES.exportar, { titulo: 'Exportar' }),
        ]}
      />

      <Secao titulo="Minhas turmas" acao="+ Nova" aoPressionarAcao={() => setNovaTurma({ nome: '', serie: '', periodo: '' })} />
      {turmas.length === 0 ? (
        <EstadoVazio
          icone="easel-outline"
          titulo="Nenhuma turma ainda"
          mensagem="A coordenação vincula você às turmas — ou crie uma agora."
          acao={{ titulo: 'Criar turma', icone: 'add', aoPressionar: () => setNovaTurma({ nome: '', serie: '', periodo: '' }) }}
        />
      ) : turmas.map((turma) => {
        const feita = resumo.chamadaFeita(turma.id);
        return (
          <Cartao key={turma.id}>
            <Pressable
              style={({ pressed }) => [e.turmaTopo, pressed && e.pressionado]}
              onPress={() => router.navigate(`/professor/turma/${turma.id}`)}
              accessibilityRole="button"
              accessibilityLabel={turma.nome}
            >
              <View style={{ flex: 1 }}>
                <Text style={e.turmaNome}>{turma.nome}</Text>
                <Text style={e.turmaInfo}>
                  {[turma.serie, turma.periodo, `${resumo.alunosPorTurma(turma.id)} alunos`].filter(Boolean).join(' · ')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Cores.textoFraco} />
            </Pressable>
            <View style={e.turmaAcoes}>
              <Botao
                compacto
                variante={feita ? 'secundario' : 'primario'}
                icone={feita ? 'checkmark-done' : 'checkbox-outline'}
                titulo={feita ? 'Chamada feita' : 'Fazer chamada'}
                aoPressionar={() => router.navigate(`/professor/chamada/${turma.id}`)}
                style={{ flex: 1 }}
              />
              <Botao
                compacto
                variante="secundario"
                icone="school-outline"
                titulo="Boletim"
                aoPressionar={() => router.navigate(`/professor/boletim/${turma.id}`)}
                style={{ flex: 1 }}
              />
            </View>
          </Cartao>
        );
      })}

      {resumo.pendentes.length ? (
        <>
          <Secao titulo="Correções pendentes" />
          {resumo.pendentes.slice(0, 5).map(({ avaliacao, faltam, total }) => (
            <LinhaLista
              key={avaliacao.id}
              icone="create-outline"
              cor={Cores.alerta}
              titulo={avaliacao.titulo}
              subtitulo={`${nomeTurma(avaliacao.turmaId)} · faltam ${faltam} de ${total}`}
              aoPressionar={() => router.navigate(`/professor/notas-avaliacao/${avaliacao.id}`)}
            />
          ))}
        </>
      ) : null}

      {resumo.proximas.length ? (
        <>
          <Secao titulo="Próximas avaliações" acao="Agenda" aoPressionarAcao={() => router.navigate('/professor/agenda')} />
          {resumo.proximas.slice(0, 4).map((a) => (
            <LinhaLista
              key={a.id}
              icone="calendar-outline"
              cor={Cores.azul}
              titulo={a.titulo}
              subtitulo={`${nomeTurma(a.turmaId)} · ${formatarDataCurta(a.data)}`}
              direita={<View style={e.prazo}><Text style={e.prazoTexto}>{descreverPrazo(a.data)}</Text></View>}
              aoPressionar={() => router.navigate(`/professor/notas-avaliacao/${a.id}`)}
              mostrarSeta={false}
            />
          ))}
        </>
      ) : null}

      <FormularioAvaliacao
        visivel={novaAvaliacao}
        aoFechar={() => setNovaAvaliacao(false)}
        aoSalvar={(a) => router.navigate(`/professor/notas-avaliacao/${a.id}`)}
      />

      <ModalFormulario
        visivel={Boolean(novaTurma)}
        aoFechar={() => setNovaTurma(null)}
        titulo="Nova turma"
        rodape={<Botao titulo="Criar turma" icone="checkmark" carregando={salvandoTurma} desabilitado={!novaTurma?.nome?.trim()} aoPressionar={criarTurma} />}
      >
        <Campo rotulo="Nome *" valor={novaTurma?.nome} aoMudar={(v) => setNovaTurma((t) => ({ ...t, nome: v }))} placeholder="Ex.: 9º Ano A" />
        <Campo rotulo="Série" valor={novaTurma?.serie} aoMudar={(v) => setNovaTurma((t) => ({ ...t, serie: v }))} placeholder="Ex.: 9º Ano" />
        <Campo rotulo="Período" valor={novaTurma?.periodo} aoMudar={(v) => setNovaTurma((t) => ({ ...t, periodo: v }))} placeholder="Manhã, Tarde, Noite" />
      </ModalFormulario>
    </Tela>
  );
}

const e = StyleSheet.create({
  turmaTopo: { flexDirection: 'row', alignItems: 'center' },
  pressionado: { opacity: 0.6 },
  turmaNome: { fontSize: 18, fontWeight: '800', color: Cores.texto },
  turmaInfo: { fontSize: 13, color: Cores.textoClaro, marginTop: 2 },
  turmaAcoes: { flexDirection: 'row', gap: Espaco.sm, marginTop: Espaco.md },
  prazo: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Raio.total, backgroundColor: comAlfa(Cores.azul, 0.12) },
  prazoTexto: { fontSize: 12, fontWeight: '800', color: Cores.azul },
});
