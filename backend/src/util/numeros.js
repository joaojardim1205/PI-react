// Converte para Number, devolvendo null para valores ausentes/invalidos.
function numeroOuNulo(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : null;
}

function booleano(valor) {
  return valor === true || valor === 1 || valor === '1';
}

module.exports = { numeroOuNulo, booleano };
