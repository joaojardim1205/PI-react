import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { formatarData, hojeISO } from './datas';

/**
 * Exportação de dados para arquivo + folha de compartilhamento nativa
 * (WhatsApp, e-mail, Google Drive, "Salvar em Arquivos", Planilhas...).
 *
 * Uma "tabela" é { titulo, subtitulo?, colunas: [{ titulo, valor: (linha) => any }], linhas: [] }.
 */

export const FORMATOS = [
  { valor: 'pdf', rotulo: 'PDF', icone: 'document-outline', descricao: 'Para imprimir ou enviar' },
  { valor: 'csv', rotulo: 'Planilha', icone: 'grid-outline', descricao: 'Excel, Google Planilhas, Numbers' },
  { valor: 'json', rotulo: 'JSON', icone: 'code-slash-outline', descricao: 'Backup ou outros sistemas' },
];

const MIME = {
  pdf: { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' },
  csv: { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' },
  json: { mimeType: 'application/json', UTI: 'public.json' },
};

const texto = (valor) => (valor === null || valor === undefined ? '' : String(valor));

const escaparHtml = (valor) => texto(valor)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// CSV com ";" e BOM UTF-8: é o formato que o Excel em português abre com acentos corretos.
function celulaCsv(valor) {
  const t = texto(valor);
  return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

function gerarCsv(tabelas) {
  const blocos = tabelas.map((tabela) => {
    const cabecalho = tabela.colunas.map((c) => celulaCsv(c.titulo)).join(';');
    const linhas = tabela.linhas.map((linha) => tabela.colunas.map((c) => celulaCsv(c.valor(linha))).join(';'));
    const titulo = tabelas.length > 1 ? [celulaCsv(tabela.titulo)] : [];
    return [...titulo, cabecalho, ...linhas].join('\r\n');
  });
  return `﻿${blocos.join('\r\n\r\n')}`;
}

function gerarJson(tabelas) {
  const dados = {};
  for (const tabela of tabelas) {
    dados[tabela.titulo] = tabela.linhas.map((linha) => Object.fromEntries(
      tabela.colunas.map((c) => [c.titulo, c.valor(linha) ?? null])
    ));
  }
  return JSON.stringify({ geradoEm: new Date().toISOString(), origem: 'Easy Class', dados }, null, 2);
}

function gerarHtml(tabelas, { titulo, subtitulo } = {}) {
  const secoes = tabelas.map((tabela) => `
    <h2>${escaparHtml(tabela.titulo)}</h2>
    ${tabela.subtitulo ? `<p class="sub">${escaparHtml(tabela.subtitulo)}</p>` : ''}
    ${tabela.linhas.length ? `
    <table>
      <thead><tr>${tabela.colunas.map((c) => `<th>${escaparHtml(c.titulo)}</th>`).join('')}</tr></thead>
      <tbody>${tabela.linhas.map((linha) => `<tr>${tabela.colunas.map((c) => `<td>${escaparHtml(c.valor(linha))}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>` : '<p class="vazio">Nenhum registro.</p>'}`).join('');

  return `<!doctype html><html><head><meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, Roboto, Helvetica, Arial, sans-serif; color: #16201F; margin: 28px; }
    header { border-bottom: 3px solid #2B4A49; padding-bottom: 10px; margin-bottom: 18px; }
    h1 { font-size: 20px; margin: 0; color: #2B4A49; }
    h2 { font-size: 15px; margin: 22px 0 4px; color: #2B4A49; }
    .sub, .meta { color: #62706F; font-size: 11px; margin: 2px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th { background: #2B4A49; color: #fff; text-align: left; padding: 6px; }
    td { border-bottom: 1px solid #DCE2E2; padding: 5px 6px; vertical-align: top; }
    tr:nth-child(even) td { background: #F3F5F5; }
    .vazio { color: #94A09F; font-size: 11px; }
  </style></head><body>
  <header><h1>${escaparHtml(titulo || 'Easy Class')}</h1>
  <p class="meta">${escaparHtml(subtitulo || '')} · Gerado em ${formatarData(hojeISO())}</p></header>
  ${secoes}
  </body></html>`;
}

function nomeDeArquivo(base, extensao) {
  const limpo = String(base || 'easy-class')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  return `${limpo || 'easy-class'}-${hojeISO()}.${extensao}`;
}

/**
 * Gera o arquivo no formato pedido e abre o compartilhamento do sistema.
 * Lança erro se o aparelho não permitir compartilhar.
 */
export async function exportarTabelas(tabelas, { formato, titulo, subtitulo }) {
  if (Platform.OS === 'web') return baixarNoNavegador(tabelas, { formato, titulo, subtitulo });
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Este aparelho não permite compartilhar arquivos.');
  }
  const destino = new File(Paths.cache, nomeDeArquivo(titulo, formato));
  if (destino.exists) destino.delete();

  if (formato === 'pdf') {
    const { uri } = await Print.printToFileAsync({ html: gerarHtml(tabelas, { titulo, subtitulo }) });
    new File(uri).move(destino);
  } else {
    destino.create();
    destino.write(formato === 'csv' ? gerarCsv(tabelas) : gerarJson(tabelas));
  }

  await Sharing.shareAsync(destino.uri, { ...MIME[formato], dialogTitle: titulo });
}

// Navegador (plano B): sem sistema de arquivos nem folha de compartilhamento. CSV/JSON viram
// download direto; o PDF abre a impressão do navegador (escolher "Salvar como PDF").
async function baixarNoNavegador(tabelas, { formato, titulo, subtitulo }) {
  if (formato === 'pdf') return imprimirTabelas(tabelas, { titulo, subtitulo });
  const conteudo = formato === 'csv' ? gerarCsv(tabelas) : gerarJson(tabelas);
  const url = URL.createObjectURL(new Blob([conteudo], { type: MIME[formato].mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nomeDeArquivo(titulo, formato);
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Abre a visualização de impressão do sistema (impressora ou "Salvar como PDF").
export async function imprimirTabelas(tabelas, { titulo, subtitulo }) {
  const html = gerarHtml(tabelas, { titulo, subtitulo });
  if (Platform.OS !== 'web') {
    await Print.printAsync({ html });
    return;
  }
  // Na web o expo-print imprimiria a tela do app, não o relatório: imprime um iframe oculto.
  const quadro = document.createElement('iframe');
  quadro.style.cssText = 'position:fixed;width:0;height:0;border:0;';
  quadro.onload = () => {
    quadro.contentWindow.print();
    setTimeout(() => quadro.remove(), 1000);
  };
  quadro.srcdoc = html;
  document.body.appendChild(quadro);
}
