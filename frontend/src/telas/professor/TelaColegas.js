import React, { useState } from 'react';
import { Linking } from 'react-native';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import Tela from '../../componentes/Tela';
import LinhaLista from '../../componentes/LinhaLista';
import EstadoVazio from '../../componentes/EstadoVazio';
import { Busca } from '../../componentes/Campo';
import { idsIguais } from '../../util/ids';

// Outros professores da escola, com as turmas de cada um. Toque para enviar e-mail.
export default function TelaColegas() {
  const { usuario } = useAutenticacao();
  const { professores, turmas } = useDados();
  const [busca, setBusca] = useState('');

  const termo = busca.trim().toLowerCase();
  const colegas = professores
    .filter((p) => !idsIguais(p.id, usuario.id))
    .filter((p) => !termo || p.nome.toLowerCase().includes(termo) || p.disciplina.toLowerCase().includes(termo));

  return (
    <Tela titulo="Colegas" subtitulo="Professores da sua escola" podeVoltar>
      {professores.length > 6 ? <Busca valor={busca} aoMudar={setBusca} placeholder="Nome ou disciplina" /> : null}
      {colegas.length === 0 ? (
        <EstadoVazio icone="people-outline" titulo="Nenhum colega encontrado" />
      ) : colegas.map((p) => {
        const turmasDele = turmas.filter((t) => t.ativa && idsIguais(t.professorId, p.id)).map((t) => t.nome);
        return (
          <LinhaLista
            key={p.id}
            titulo={p.nome}
            subtitulo={p.disciplina || 'Disciplina não informada'}
            detalhe={turmasDele.length ? `Turmas: ${turmasDele.join(', ')}` : 'Sem turmas atribuídas'}
            aoPressionar={() => Linking.openURL(`mailto:${p.email}`).catch(() => {})}
            mostrarSeta={false}
          />
        );
      })}
    </Tela>
  );
}
