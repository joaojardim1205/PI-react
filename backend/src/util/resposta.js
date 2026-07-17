// Envolve handlers async encaminhando erros ao middleware de erro global.
function assincrono(fn) {
  return (req, res, proximo) => Promise.resolve(fn(req, res, proximo)).catch(proximo);
}

function ok(res, dados, status = 200) {
  return res.status(status).json({ sucesso: true, dados });
}

function erro(res, mensagem, status = 400) {
  return res.status(status).json({ sucesso: false, erro: mensagem });
}

module.exports = { assincrono, ok, erro };
