import { Redirect } from 'expo-router';

/**
 * Rota raiz "/". A Guarda em app/_layout.js já cuida do redirecionamento
 * conforme o estado de autenticação; aqui apenas apontamos para o login
 * como destino padrão caso a Guarda ainda não tenha decidido.
 */
export default function Index() {
  return <Redirect href="/login" />;
}
