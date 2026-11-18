// Substitui módulos nativos (indisponíveis no Jest) por versões em memória.

jest.mock('@react-native-async-storage/async-storage', () => (
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
));

jest.mock('expo-print', () => ({
  printToFileAsync: jest.fn(async () => ({ uri: 'file:///tmp/relatorio.pdf' })),
  printAsync: jest.fn(async () => {}),
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => {}),
}));

jest.mock('expo-file-system', () => {
  class File {
    constructor(diretorio, nome) { this.uri = nome ? `${diretorio.uri}/${nome}` : diretorio; this.exists = false; }
    delete() {}
    create() {}
    write() {}
    move(destino) { this.uri = destino.uri; }
  }
  return { File, Paths: { cache: { uri: 'file:///cache' } } };
});

jest.mock('@react-native-community/datetimepicker', () => () => null);

jest.mock('expo-router', () => {
  const roteador = {
    navigate: jest.fn(), push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: jest.fn(() => true),
  };
  return {
    useRouter: () => roteador,
    useLocalSearchParams: jest.fn(() => ({})),
    usePathname: jest.fn(() => '/'),
    Redirect: () => null,
    __roteador: roteador,
  };
});
