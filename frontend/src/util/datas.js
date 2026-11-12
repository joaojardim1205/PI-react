// Datas trafegam como texto 'AAAA-MM-DD' (o MySQL devolve DATE assim).
// Sempre em horário LOCAL — toISOString() usaria UTC e trocaria o dia à noite.

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

const doisDigitos = (n) => String(n).padStart(2, '0');

export function paraISO(data) {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

export function deISO(texto) {
  if (!texto) return null;
  const [ano, mes, dia] = String(texto).slice(0, 10).split('-').map(Number);
  if (!ano || !mes || !dia) return null;
  return new Date(ano, mes - 1, dia);
}

export const hojeISO = () => paraISO(new Date());

// '2026-10-20' → '20/10/2026'
export function formatarData(texto) {
  const data = deISO(texto);
  if (!data) return 'Sem data';
  return `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}/${data.getFullYear()}`;
}

// '2026-10-20' → 'ter, 20 out'
export function formatarDataCurta(texto) {
  const data = deISO(texto);
  if (!data) return 'Sem data';
  return `${DIAS[data.getDay()]}, ${data.getDate()} ${MESES[data.getMonth()]}`;
}

// Diferença em dias inteiros entre hoje e a data (negativo = passado).
export function diasAte(texto) {
  const data = deISO(texto);
  if (!data) return null;
  const hoje = deISO(hojeISO());
  return Math.round((data - hoje) / 86400000);
}

export function descreverPrazo(texto) {
  const dias = diasAte(texto);
  if (dias === null) return 'Sem data';
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Amanhã';
  if (dias === -1) return 'Ontem';
  if (dias > 1) return `Em ${dias} dias`;
  return `Há ${-dias} dias`;
}

const MESES_EXTENSO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
  'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// '2026-10-20' → 'outubro de 2026'
export function formatarMesAno(texto) {
  const data = deISO(texto);
  return data ? `${MESES_EXTENSO[data.getMonth()]} de ${data.getFullYear()}` : 'Sem data';
}
