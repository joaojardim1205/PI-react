import LayoutAbas from '../../../src/componentes/LayoutAbas';

const ABAS = [
  { nome: 'painel', titulo: 'Painel', icone: 'home' },
  { nome: 'turmas', titulo: 'Turmas', icone: 'easel' },
  { nome: 'alunos', titulo: 'Alunos', icone: 'school' },
  { nome: 'professores', titulo: 'Professores', icone: 'people' },
  { nome: 'mais', titulo: 'Mais', icone: 'grid' },
];

export default function Layout() {
  return <LayoutAbas abas={ABAS} />;
}
