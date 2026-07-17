import { Professor, Admin } from '../modelos/Usuario';
import { Instituicao } from '../modelos/Instituicao';
import { TipoAvaliacao } from '../modelos/Avaliacao';

/**
 * Dados mínimos do sistema (fallback offline).
 *
 * Aqui ficam APENAS os cadastros de login essenciais (admin e professor),
 * que espelham os usuários semeados pelo backend (script db:setup).
 * Todo o resto — instituições, turmas, alunos, avaliações, resultados —
 * vem do backend MySQL via API e é gerenciado em memória pelo ContextoDados.
 *
 * OBS.: as credenciais abaixo servem apenas para o modo offline (quando
 * o backend está indisponível). O backend usa email + senha "123456"
 * (hash bcrypt aplicado por `npm run db:setup`).
 */

// ─── LOGINS ESSENCIAIS (espelho do seed do backend) ───────────────────────
export const professores = [
  new Professor({
    id: 't1',
    nome: 'Professor Exemplo',
    email: 'professor@easyclass.com',
    usuario: 'professor@easyclass.com',
    senha: '123456',
    disciplina: 'Português',
    instituicoes: ['i1'],
  }),
];

export const admins = [
  new Admin({
    id: 'a1',
    nome: 'Administrador Geral',
    email: 'admin@easyclass.com',
    usuario: 'admin@easyclass.com',
    senha: '123456',
    instituicaoId: 'i1',
  }),
];

// Sem alunos fictícios — o cadastro é feito pelo admin/professor no app.
export const alunos = [];

// ─── INSTITUIÇÃO PADRÃO (espelho do seed do backend) ──────────────────────
export const instituicoes = [
  new Instituicao({
    id: 'i1',
    nome: 'Easy Class Escola Modelo',
    endereco: 'Novo Hamburgo',
    cor: '#2B4A49',
  }),
];

// ─── SEM TURMAS, AVALIAÇÕES OU RESULTADOS FICTÍCIOS ───────────────────────
export const turmas = [];
export const avaliacoes = [];
export const resultados = [];

// ─── TIPOS DE AVALIAÇÃO PADRÃO (referência estática da UI) ────────────────
// Estes tipos também são semeados no backend em `tipos_avaliacao`.
export const tiposAvaliacao = [
  new TipoAvaliacao({ id: 'prova',     nome: 'Prova',     icone: 'document-text-outline', cor: '#4D9ED5', modo: 'quantitativo', removivel: false, descricao: 'Avaliação escrita com questões.' }),
  new TipoAvaliacao({ id: 'trabalho',  nome: 'Trabalho',  icone: 'book-outline',          cor: '#6BC96B', modo: 'misto',        removivel: false, descricao: 'Atividade prática ou pesquisa.' }),
  new TipoAvaliacao({ id: 'redacao',   nome: 'Redação',   icone: 'create-outline',        cor: '#F0954A', modo: 'misto',        removivel: false, descricao: 'Produção textual avaliada.' }),
  new TipoAvaliacao({ id: 'seminario', nome: 'Seminário', icone: 'easel-outline',         cor: '#9B8CE8', modo: 'qualitativo',  removivel: true,  descricao: 'Apresentação oral em grupo.' }),
];

// ─── MENÇÕES QUALITATIVAS PADRÃO (escala BNCC) ────────────────────────────
// Também semeadas no backend em `mencoes`.
export const mencoes = [
  { codigo: 'ND', nome: 'Não Desenvolvido',        cor: '#E5675A', notaMin: 0,   notaMax: 3.9 },
  { codigo: 'ED', nome: 'Em Desenvolvimento',      cor: '#F0954A', notaMin: 4,   notaMax: 5.9 },
  { codigo: 'D',  nome: 'Desenvolvido',            cor: '#4D9ED5', notaMin: 6,   notaMax: 8.4 },
  { codigo: 'PD', nome: 'Plenamente Desenvolvido', cor: '#6BC96B', notaMin: 8.5, notaMax: 10 },
];

// ─── AUTENTICAÇÃO OFFLINE (fallback quando o backend está fora) ───────────
/**
 * Aceita tanto o e-mail completo (usado pelo backend) quanto um "usuario"
 * curto, e compara por igualdade simples. Só é usada como fallback local.
 */
export function autenticar(usuario, senha, papel) {
  const lista = papel === 'admin' ? admins : professores;
  const chave = (usuario || '').trim().toLowerCase();
  return lista.find((u) => {
    const casaLogin =
      (u.usuario || '').toLowerCase() === chave ||
      (u.email || '').toLowerCase() === chave;
    return casaLogin && u.senha === senha;
  });
}
