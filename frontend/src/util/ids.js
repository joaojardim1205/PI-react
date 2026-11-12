// Ids chegam como número da API e como texto dos parâmetros de rota: compara pelo texto.
export const idsIguais = (a, b) => String(a) === String(b);
