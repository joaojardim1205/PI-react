// Tema visual do aplicativo Easy Class
// Paleta de cores extraída do protótipo (Figma) e do App.js original

export const Cores = {
  primaria:     '#2B4A49',   // verde-petróleo escuro — identidade da marca
  primariaClara:'#3C6463',   // variação clara do verde-petróleo
  azul:         '#4D9ED5',   // curva azul / avaliações
  azulClaro:    '#7FBDE6',
  amarelo:      '#F2D024',   // curva amarela
  coral:        '#E5675A',   // curva coral / alertas
  verde:        '#6BC96B',   // curva verde / sucesso
  roxo:         '#9B8CE8',   // popups de confirmação (estilo Figma)
  roxoEscuro:   '#7B6BD6',
  laranja:      '#F0954A',   // categorias extras

  fundo:        '#FFFFFF',
  fundoApp:     '#EEF1F1',   // fundo cinza claro das telas internas
  fundoInput:   '#EEEEEE',
  fundoCartao:  '#F7F7F7',

  texto:        '#1A1A1A',
  textoClaro:   '#767676',
  borda:        '#1A1A1A',
  bordaSuave:   '#E2E2E2',

  sidebarProfessor:   '#2B4A49', // verde-petróleo (visão professor)
  sidebarCoordenacao: '#8B2020', // vinho/vermelho (visão coordenação)
  sidebarAdmin:       '#8A6D1D', // dourado/âmbar escuro (visão administração)

  sucesso:      '#6BC96B',
  perigo:       '#E5675A',
  branco:       '#FFFFFF',
};

// Cores das menções qualitativas (padrão BNCC: ND/ED/D/PD)
export const CoresMencao = {
  ND: '#E5675A', // Não Desenvolvido — coral
  ED: '#F0954A', // Em Desenvolvimento — laranja
  D:  '#4D9ED5', // Desenvolvido — azul
  PD: '#6BC96B', // Plenamente Desenvolvido — verde
};

// Paleta utilizada para escolher cores ao criar tipos/categorias personalizadas
export const PaletaPersonalizada = [
  '#4D9ED5', '#6BC96B', '#F2D024', '#E5675A',
  '#9B8CE8', '#F0954A', '#2B4A49', '#7B6BD6',
];

// Cor de destaque (sidebar, cabeçalhos) conforme o papel do usuário logado
export function corPorPapel(papel) {
  if (papel === 'admin') return Cores.sidebarAdmin;
  if (papel === 'coordenacao') return Cores.sidebarCoordenacao;
  return Cores.sidebarProfessor;
}

export const Pontos = {
  movel: 640,
  tablet: 1024,
};

// Sombra padrão reutilizável (compatível iOS / Android / Web)
export const sombra = (elevacao = 3) => ({
  shadowColor: '#000',
  shadowOffset: { width: 0, height: Math.max(1, Math.round(elevacao / 2)) },
  shadowOpacity: 0.1,
  shadowRadius: elevacao,
  elevation: elevacao,
});

// Sombra colorida (efeito "glow" suave para destaques)
export const sombraColorida = (cor, elevacao = 6) => ({
  shadowColor: cor,
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.3,
  shadowRadius: elevacao,
  elevation: elevacao,
});
