import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Cores, Espaco, corPorPapel } from '../../estilos/tema';
import { useDados } from '../../contextos/ContextoDados';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import {
  calcularBoletim, corDaNota, dadosDaTurma, formatarNota, resumoDoBoletim,
} from '../../util/desempenho';
import Tela from '../../componentes/Tela';
import Cartao, { Secao } from '../../componentes/Cartao';
import Avatar from '../../componentes/Avatar';
import Estatistica, { GradeEstatisticas } from '../../componentes/Estatistica';
import EstadoVazio from '../../componentes/EstadoVazio';
import LinhaLista from '../../componentes/LinhaLista';
import BannerPainel from '../../componentes/BannerPainel';
import Atalhos from '../../componentes/Atalhos';
import { idsIguais } from '../../util/ids';
import { FUNCOES } from '../../util/funcoes';

/**
 * Visão da rede: totais, atalhos da administração e de TODAS as funções da
 * coordenação (a administração entra na área /coordenacao com acesso a todas as
 * escolas) e comparação entre escolas (média e frequência).
 */
export default function TelaPainelAdmin() {
  const router = useRouter();
  const { usuario } = useAutenticacao();
  const {
    instituicoes, professores, coordenadores, alunos, turmas, avaliacoes, resultados, frequencias,
  } = useDados();
  const cor = corPorPapel(usuario?.papel);

  const escolas = useMemo(() => instituicoes.map((escola) => {
    const turmasEscola = turmas.filter((t) => t.ativa && idsIguais(t.instituicaoId, escola.id));
    const linhas = turmasEscola.flatMap((turma) => calcularBoletim(
      dadosDaTurma(turma.id, { alunos, avaliacoes, resultados, frequencias })
    ));
    return {
      escola,
      turmas: turmasEscola.length,
      alunos: alunos.filter((a) => idsIguais(a.instituicaoId, escola.id)).length,
      professores: professores.filter((p) => idsIguais(p.instituicaoId, escola.id)).length,
      coordenadores: coordenadores.filter((c) => idsIguais(c.instituicaoId, escola.id)).length,
      ...resumoDoBoletim(linhas),
    };
  }), [instituicoes, turmas, alunos, avaliacoes, resultados, frequencias, professores, coordenadores]);

  const semCoordenacao = escolas.filter((x) => !x.coordenadores);
  const ir = (funcao, extra) => ({ ...funcao, ...extra, aoPressionar: () => router.navigate(funcao.rota) });

  return (
    <Tela titulo="Rede de ensino" subtitulo="Administração" logo>
      <BannerPainel
        papel="admin"
        cor={cor}
        titulo={`Olá, ${usuario?.nome?.split(' ')[0] || ''}!`}
        mensagem={`${instituicoes.length} escola(s) e ${turmas.filter((t) => t.ativa).length} turma(s) ativas na rede.`}
      />

      <GradeEstatisticas>
        <Estatistica icone="business-outline" valor={instituicoes.length} rotulo="Escolas" cor={cor} />
        <Estatistica icone="people-outline" valor={professores.length} rotulo="Professores" cor={Cores.primaria} />
        <Estatistica icone="school-outline" valor={alunos.length} rotulo="Alunos" cor={Cores.azul} />
      </GradeEstatisticas>

      {semCoordenacao.length ? (
        <LinhaLista
          icone="alert-circle-outline"
          cor={Cores.alerta}
          titulo={`${semCoordenacao.length} escola(s) sem coordenação`}
          subtitulo={semCoordenacao.map((x) => x.escola.nome).join(', ')}
          aoPressionar={() => router.navigate('/admin/coordenadores')}
        />
      ) : null}

      <Secao titulo="Administração da rede" />
      <Atalhos
        itens={[
          ir(FUNCOES.escolas),
          ir(FUNCOES.coordenadores),
          ir(FUNCOES.exportar, { titulo: 'Exportar' }),
        ]}
      />

      <Secao titulo="Funções da coordenação" />
      <Text style={e.explicacao}>Tudo o que a coordenação faz, com acesso a todas as escolas da rede.</Text>
      <Atalhos
        itens={[
          ir(FUNCOES.painelEscola, { titulo: 'Painel e alertas' }),
          ir(FUNCOES.turmas),
          ir(FUNCOES.alunos),
          ir(FUNCOES.professores),
          ir(FUNCOES.disciplinas),
          ir(FUNCOES.reguaEscola),
        ]}
      />

      <Secao titulo="Escolas" acao="Gerenciar" aoPressionarAcao={() => router.navigate('/admin/instituicoes')} />
      {escolas.length === 0 ? (
        <EstadoVazio icone="business-outline" titulo="Nenhuma escola" mensagem="Cadastre a primeira escola da rede." acao={{ titulo: 'Cadastrar escola', icone: 'add', aoPressionar: () => router.navigate('/admin/instituicoes') }} />
      ) : escolas.map((x) => (
        <Cartao key={x.escola.id}>
          <View style={e.topo}>
            <Avatar nome={x.escola.nome} icone="business" cor={x.escola.cor || cor} />
            <View style={{ flex: 1 }}>
              <Text style={e.nome}>{x.escola.nome}</Text>
              <Text style={e.info}>{x.escola.endereco || 'Endereço não informado'}</Text>
            </View>
          </View>
          <View style={e.numeros}>
            {[
              { rotulo: 'Turmas', valor: x.turmas },
              { rotulo: 'Alunos', valor: x.alunos },
              { rotulo: 'Profs.', valor: x.professores },
              { rotulo: 'Média', valor: formatarNota(x.media), cor: corDaNota(x.media, Cores) },
              { rotulo: 'Freq.', valor: x.frequencia === null ? '—' : `${x.frequencia}%` },
            ].map((n) => (
              <View key={n.rotulo} style={e.numero}>
                <Text style={[e.numeroValor, n.cor && { color: n.cor }]}>{n.valor}</Text>
                <Text style={e.numeroRotulo}>{n.rotulo}</Text>
              </View>
            ))}
          </View>
        </Cartao>
      ))}
    </Tela>
  );
}

const e = StyleSheet.create({
  explicacao: { fontSize: 13, color: Cores.textoClaro, marginTop: -Espaco.xs },
  topo: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  nome: { fontSize: 17, fontWeight: '800', color: Cores.texto },
  info: { fontSize: 13, color: Cores.textoClaro, marginTop: 2 },
  numeros: { flexDirection: 'row', marginTop: Espaco.md, paddingTop: Espaco.md, borderTopWidth: 1, borderTopColor: Cores.bordaSuave },
  numero: { flex: 1, alignItems: 'center' },
  numeroValor: { fontSize: 17, fontWeight: '800', color: Cores.texto },
  numeroRotulo: { fontSize: 11, fontWeight: '700', color: Cores.textoClaro, marginTop: 2 },
});
