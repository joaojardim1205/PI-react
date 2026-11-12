import LayoutAbas from '../../../src/componentes/LayoutAbas';

const ABAS = [
  { nome: 'painel', titulo: 'Painel', icone: 'home' },
  { nome: 'instituicoes', titulo: 'Escolas', icone: 'business' },
  { nome: 'coordenadores', titulo: 'Coordenação', icone: 'shield-checkmark' },
  { nome: 'mais', titulo: 'Mais', icone: 'grid' },
];

export default function Layout() {
  return <LayoutAbas abas={ABAS} />;
}
