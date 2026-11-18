import { Cores, corPorPapel } from '../estilos/tema';

/**
 * Catálogo das funções do app: título, ícone (Ionicons sólido — use `${icone}-outline`
 * em listas), cor e rota. Os atalhos dos painéis e o menu "Mais" saem daqui, então
 * cada função tem o mesmo nome, ícone e cor em todo o app.
 *
 * As rotas /coordenacao/* também valem para a administração (app/_layout.js libera a área).
 */
export const FUNCOES = {
  // Professor
  agenda: { titulo: 'Agenda', icone: 'calendar', cor: Cores.azul, rota: '/professor/agenda' },
  meusAlunos: { titulo: 'Meus alunos', icone: 'people', cor: Cores.rosa, rota: '/professor/alunos' },
  reguaProfessor: { titulo: 'Tipos de avaliação', icone: 'ribbon', cor: Cores.roxo, rota: '/professor/tipos-avaliacao' },
  colegas: { titulo: 'Colegas', icone: 'person', cor: Cores.laranja, rota: '/professor/colegas' },

  // Coordenação (e administração)
  painelEscola: { titulo: 'Painel da coordenação', icone: 'speedometer', cor: corPorPapel('coordenacao'), rota: '/coordenacao/painel' },
  turmas: { titulo: 'Turmas', icone: 'easel', cor: Cores.laranja, rota: '/coordenacao/turmas' },
  alunos: { titulo: 'Alunos', icone: 'school', cor: Cores.azul, rota: '/coordenacao/alunos' },
  professores: { titulo: 'Professores', icone: 'people', cor: Cores.primaria, rota: '/coordenacao/professores' },
  disciplinas: { titulo: 'Disciplinas', icone: 'book', cor: Cores.verde, rota: '/coordenacao/disciplinas' },
  reguaEscola: { titulo: 'Tipos de avaliação', icone: 'ribbon', cor: Cores.roxo, rota: '/coordenacao/avaliacao-config' },

  // Administração
  escolas: { titulo: 'Escolas', icone: 'business', cor: corPorPapel('admin'), rota: '/admin/instituicoes' },
  coordenadores: { titulo: 'Coordenadores', icone: 'shield-checkmark', cor: Cores.rosa, rota: '/admin/coordenadores' },

  // Todos
  exportar: { titulo: 'Exportar dados', icone: 'share-social', cor: Cores.ciano, rota: '/exportar' },
};
