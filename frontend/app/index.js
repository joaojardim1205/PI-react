import { Redirect } from 'expo-router';
import { useAutenticacao } from '../src/contextos/ContextoAutenticacao';

const INICIO_POR_PAPEL = {
  professor: '/professor/inicio',
  coordenacao: '/coordenacao/painel',
  admin: '/admin/painel',
};

// Rota "/": leva cada perfil à sua tela inicial (ou ao login).
export default function Index() {
  const { usuario } = useAutenticacao();
  return <Redirect href={usuario ? INICIO_POR_PAPEL[usuario.papel] : '/login'} />;
}
