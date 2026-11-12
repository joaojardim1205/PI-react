import LayoutAbas from '../../../src/componentes/LayoutAbas';

const ABAS = [
  { nome: 'inicio', titulo: 'Início', icone: 'home' },
  { nome: 'agenda', titulo: 'Agenda', icone: 'calendar' },
  { nome: 'alunos', titulo: 'Alunos', icone: 'people' },
  { nome: 'mais', titulo: 'Mais', icone: 'grid' },
];

export default function Layout() {
  return <LayoutAbas abas={ABAS} />;
}
