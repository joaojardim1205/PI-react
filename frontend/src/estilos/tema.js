// Tema visual do Easy Class — tokens de cor, espaçamento, raio e tipografia.
// Toda tela/componente deve usar estes tokens em vez de valores soltos.

export const Cores = {
  primaria:      '#0B7D72',   // verde-água — identidade da marca (texto branco por cima: 5:1)
  primariaClara: '#16B3A3',
  primariaSuave: '#DDF3F0',   // fundo de destaques da marca

  azul:     '#3478F6',
  amarelo:  '#F2B705',
  coral:    '#F0605D',
  verde:    '#1F9A57',
  roxo:     '#7C5CE0',
  laranja:  '#DB6B1E',
  rosa:     '#E0508A',
  ciano:    '#0D8DAD',

  fundo:       '#F3F6FA',     // fundo das telas
  superficie:  '#FFFFFF',     // cartões, folhas, campos
  fundoInput:  '#F1F4F8',
  texto:       '#16202B',
  textoClaro:  '#5F6B7A',
  textoFraco:  '#94A0AE',
  borda:       '#DCE3EB',
  bordaSuave:  '#ECF0F4',

  sucesso: '#2FB36D',
  alerta:  '#E8842A',
  perigo:  '#D9534F',
  branco:  '#FFFFFF',
  sobreposicao: 'rgba(10, 20, 30, 0.45)',

  // Cada perfil tem sua cor: cabeçalhos, abas, banners e botões da área usam ela.
  // Todas têm contraste AA (≥ 4,5:1) com texto branco — mantenha isso ao trocar.
  papel: {
    professor:   '#0B7D72',   // verde-água
    coordenacao: '#6C4AD0',   // violeta
    admin:       '#BF5512',   // laranja
  },
};

// Paleta para escolher cores ao criar tipos de avaliação, menções e instituições
export const PaletaPersonalizada = [
  '#3D8FCB', '#3FA66B', '#E8B90C', '#E0604F',
  '#7B6BD6', '#E8843A', '#2B4A49', '#C2477F',
];

export const Espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const Raio = { sm: 8, md: 12, lg: 16, xl: 22, total: 999 };

export const Texto = {
  titulo:    { fontSize: 24, fontWeight: '800', color: Cores.texto, letterSpacing: -0.4 },
  secao:     { fontSize: 13, fontWeight: '800', color: Cores.textoClaro, textTransform: 'uppercase', letterSpacing: 0.6 },
  corpo:     { fontSize: 15, color: Cores.texto },
  destaque:  { fontSize: 16, fontWeight: '700', color: Cores.texto },
  legenda:   { fontSize: 13, color: Cores.textoClaro },
  pequeno:   { fontSize: 11, fontWeight: '700', color: Cores.textoClaro },
};

export function corPorPapel(papel) {
  return Cores.papel[papel] || Cores.papel.professor;
}

// Cor com transparência a partir de um hex de 6 dígitos (ex.: comAlfa('#2B4A49', 0.12)).
export function comAlfa(hex, alfa) {
  const valor = Math.round(Math.max(0, Math.min(1, alfa)) * 255).toString(16).padStart(2, '0');
  return `${hex.slice(0, 7)}${valor}`;
}

export const sombra = (elevacao = 2) => ({
  shadowColor: '#0B1A1A',
  shadowOffset: { width: 0, height: Math.max(1, Math.round(elevacao / 2)) },
  shadowOpacity: 0.08,
  shadowRadius: elevacao * 2,
  elevation: elevacao,
});
