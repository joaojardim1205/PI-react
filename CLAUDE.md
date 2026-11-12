# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Easy Class — a school evaluation/grading app with two independent npm projects:

- `backend/` — Express + MySQL REST API (CommonJS).
- `frontend/` — Expo / React Native app using Expo Router. **Mobile only** (Android/iOS through Expo Go) — there is no web target.

The whole codebase (variables, functions, routes, table/column names, JSON keys) is written in **Portuguese**. Keep new code consistent with this — do not introduce English identifiers into existing modules.

## Commands

### Backend (`cd backend`)
```bash
npm run dev            # start API with --watch on http://localhost:3333
npm start               # start API without watch
npm run db:setup        # DROPS and recreates the DB_NOME database from src/sql/easy_class_mysql.sql (schema + seed)
npm run db:seed-senhas   # regenerate bcrypt password hashes for seed users
npm test                # end-to-end API tests (testes/api.test.mjs): recreates DB_NOME_TESTE (default easy_class_teste), never DB_NOME
                        # testes/ (backend and frontend) is gitignored on purpose: tests are kept local, not published
```
No linter is configured. `servidor.js` and `util/configurarBanco.js` only run when executed directly, so tests can import them.

Backend config is via `backend/.env` (gitignored; template in `backend/.env.example`): `PORTA`, `CORS_ORIGEM`, `DB_HOST`, `DB_PORTA`, `DB_USUARIO`, `DB_SENHA`, `DB_NOME`, `JWT_SEGREDO`, `JWT_EXPIRACAO` (plus `DB_NOME_TESTE`, used only by the local tests).

### Frontend (`cd frontend`)
```bash
npm start            # expo start — scan the QR code with Expo Go
npm run android        # expo start --android
npm run ios            # expo start --ios
npm test              # jest-expo: renders every screen with real API fixtures + main flows
```
Tests live in `frontend/testes/` (`configurar.js` mocks the native modules and `expo-router`; `dados/*.json` are `/api/dados-iniciais` snapshots per role, captured from the seed DB — recapture them when the API shape changes). No linter is configured.

API base URL (`frontend/src/servicos/api.js`), in priority order: an address the user saved on the login screen ("Servidor: ..."), `EXPO_PUBLIC_API_URL`, the dev machine IP taken from Expo's `hostUri` (what makes Expo Go on a physical phone work) with port 3333, then `http://10.0.2.2:3333`. The phone must be on the same network as the machine running the API.

There is no root-level `package.json`/workspace — `backend` and `frontend` are run and installed independently.

## Backend architecture

Layered Express app, entry point `backend/src/servidor.js`:

- `src/config/bancoDados.js` — single `mysql2` connection pool (`pool`) plus a `consultar()` helper; all DB access goes through this pool.
- `src/rotas/index.js` — mounts every route module under `/api/*`.
- `src/middlewares/autenticacao.js` — `autenticar` (verifies JWT from `Authorization: Bearer <token>`, sets `req.usuario`) and `autorizar(...papeis)` (role gate). Roles are `ADMIN`, `COORDENADOR`, `PROFESSOR`.
- `src/util/resposta.js` — response helpers: `ok(res, dados, status)`, `erro(res, mensagem, status)`, and `assincrono(fn)` to wrap async handlers so rejections reach the error middleware. Every successful response has the shape `{ sucesso: true, dados }`; every error is `{ sucesso: false, erro }`.
- `src/middlewares/tratarErro.js` — final error-handling middleware.

### Generic CRUD factory (the key pattern)

Most resources (`instituicoes`, `disciplinas`, `turmas`, `grupos`, `tipos-avaliacao`, `mencoes`, `avaliacoes`, `questoes`, `feedbacks`, `conteudos`, `alunos`) are **not** hand-written controllers. They come from `criarCrud(tabela, campos, opcoes)` in `src/util/crud.js`, wired to routes by `montarCrud()` in `src/rotas/entidadesRotas.js`:

- `campos` is the allow-list of writable columns; only these are read from `req.body`.
- If `campos` includes `instituicao_id`, the factory auto-scopes list/get/update/delete to the caller's `req.usuario.instituicaoId` for any non-`ADMIN` user, and blocks cross-institution writes.
- Tables without `instituicao_id` (avaliacoes, questoes, conteudos, feedbacks, grupos) declare `opcoes.escopo = { campo, sql }`: the parent column and a subquery (see `ESCOPO` in `crud.js`) that lists the ids visible to an institution. The factory then filters by it and rejects writes whose parent belongs to another school. **Every new child resource needs this**, otherwise any logged-in user can edit other schools' data. Hand-written controllers (`desempenhoControlador`, `frequenciasControlador`, `gruposControlador`, `usuariosControlador`) apply the same scoping manually.
- `opcoes.referencias = { campo: ESCOPO.x }` — other FK columns that must point to the same school (e.g. `turmas.professor_id`, `avaliacoes.tipo_id`); checked on create/update together with `escopo`. Empty-string `*_id` values become NULL.
- `opcoes.reativarPor` — with `remocaoLogica`, creating a row whose unique key matches a soft-deleted row reactivates it instead of failing (alunos by `instituicao_id`+`matricula`; users do the same by e-mail in `usuariosControlador`).
- `opcoes.camposObrigatorios` — required fields, validated on create.
- `opcoes.apenasAtivos` / `opcoes.remocaoLogica` — soft-delete support (e.g. `turmas.ativa`): delete flips a flag instead of removing the row, and list excludes inactive rows unless `?incluir_inativos` is passed (get/update still reach inactive rows, so `PUT {ativa: 1}` reactivates).
- `opcoes.papeisAlteracao` — which roles may create/update/delete (default `['ADMIN','COORDENADOR','PROFESSOR']`); read (`GET`) always just requires authentication.

When adding a new simple resource, prefer adding an entry to `entidadesRotas.js` via `montarCrud()` over writing a bespoke controller. Write a dedicated controller (like `alunosControlador.js`, `desempenhoControlador.js`, `dadosIniciaisControlador.js`) only when the endpoint needs logic beyond plain CRUD (aggregation, upserts, cross-table joins).

`src/rotas/dadosIniciaisRotas.js` → `/api/dados-iniciais` is a single aggregating endpoint the frontend calls once per session to bulk-load professores/coordenadores (ADMIN only)/alunos/instituicoes/disciplinas/turmas/avaliacoes/resultados/tiposAvaliacao/mencoes/conteudos/frequencias/grupos in one `Promise.all`. It returns raw DB rows (snake_case) plus composed fields `turmas[].aluno_ids`, `grupos[].aluno_ids`, `avaliacoes[].questoes` and `resultados[].respostas` — the API speaks snake_case everywhere; only the app converts (see `servicos/normalizadores.js`). Extend it when the frontend needs another collection preloaded.

Other non-CRUD endpoints: `PUT /api/frequencias/chamada` (replaces a whole day's attendance for a class in one transaction), `PUT /api/grupos/:id/alunos` (replaces a group's members; extra routes go through `montarCrud`'s `rotasExtras` argument), `PUT /api/auth/senha` (any user changes their own password), `POST /api/desempenhos` (upsert of a grade + per-question right/wrong in `respostas`; there is no PUT).

DB schema lives entirely in `backend/src/sql/easy_class_mysql.sql` (MySQL DDL + seed data); there is no migration tool, so schema changes must be hand-edited there and re-applied with `npm run db:setup`.

## Frontend architecture

Expo Router (file-based routing). Two parallel trees:

- `frontend/app/` — route files only. Each route file re-exports a screen from `src/telas/`, e.g. `app/professor/turma/[turmaId].js` is just `export { default } from '../../../src/telas/professor/TelaTurma';`. **Route params come from the filename** (`[turmaId]`, `[avaliacaoId]`, `[alunoId]`), read with `useLocalSearchParams()`.
- `frontend/src/telas/` — screens: `professor/*`, `coordenacao/*`, `admin/*`, plus shared ones directly under `telas/` (login, perfil, mais, exportar, boletim, tipos de avaliação).

Navigation: `app/_layout.js` is a root `Stack` using `Stack.Protected` per role — `professor/*` only for professors, `coordenacao/*` for coordination **and** admin, `admin/*` only for admin, `perfil`/`exportar` for anyone logged in, `login` only when logged out. When the guard changes (login/logout) Expo Router falls back to `app/index.js`, which redirects to the role's home. Each area has `app/<area>/_layout.js` (a Stack) and an `(abas)` group whose `_layout.js` renders `src/componentes/LayoutAbas.js` (bottom tab bar with labels, max 5 tabs); detail screens (turma, chamada, boletim, notas...) sit outside `(abas)` so they push over the tabs. A new area needs a `Stack.Protected` branch in `app/_layout.js` and an entry in `INICIO_POR_PAPEL` in `app/index.js`.

Contexts (provider order in `app/_layout.js`: Autenticacao is outermost since Dados depends on it):

- `ContextoAutenticacao` — login/logout/alterarSenha, persists the JWT via `servicos/api.js`, exposes `usuario` with a frontend role: backend `PROFESSOR` → `papel: 'professor'`, `COORDENADOR` → `'coordenacao'`, `ADMIN` → `'admin'` (`papelDoBackend()` is the single place that decides this).
- `ContextoDados` — fetches `/api/dados-iniciais` once on login and holds all app data client-side plus `buscar*`/`adicionar*`/`atualizar*`/`remover*` helpers and `salvarChamada`. Mutating helpers call the API then patch local state instead of refetching — keep that pattern. The `normalizar*()` functions live in `servicos/normalizadores.js` — the only place that maps snake_case API fields to camelCase; update them together with the backend CRUD `campos` list. Request bodies are sent in snake_case. A 401 while loading logs the user out. `useTurmasDoUsuario()` returns the active classes a user follows (own classes for professors, all for coordination/admin). For admin, `adicionar*` helpers accept an `instituicaoId` (admin manages several schools).
- `ContextoPreferencias` — per-device preferences (AsyncStorage): auto observation, advance to next student after saving a grade, confirm logout.
- `ContextoToast` — `mostrarToast(mensagem, 'sucesso' | 'erro')`.

Shared building blocks — reuse instead of re-implementing:

- `componentes/Tela.js` — every authenticated screen: header (back, title, action buttons), pull-to-refresh, first-load spinner, error banner, optional fixed `rodape`.
- `componentes/TelaCadastro.js` — config-driven list + search + bottom-sheet form (used by all coordination/admin cadastros). `campos` may be a function of the form for dependent options; `campoEscola()` adds the admin-only school picker.
- `componentes/FormularioAvaliacao.js`, `PainelExportar.js`, `ModalFormulario.js` (bottom sheet + `MenuAcoes`), `Seletores.js` (`SeletorOpcao`, `SeletorCor`, `SeletorIcone`, `SeletorData` with the native date picker).
- `util/desempenho.js` — the only place with grade rules: grade from a result (manual grade beats % correct), mention from the school's scale ranges, weighted averages, attendance, report card (`calcularBoletim`, fed by `dadosDaTurma()`; `resumoDoBoletim()` for class/school averages), humanized observation. `util/ids.js` — `idsIguais()` (API ids are numbers, route params are strings); import it instead of comparing ids by hand. `util/datas.js` — dates are `'AAAA-MM-DD'` strings in **local** time (never `toISOString()`).
- `util/exportar.js` + `util/tabelasExportacao.js` — export any dataset as PDF (expo-print), CSV (`;` + BOM, opens correctly in Excel pt-BR) or JSON and open the native share sheet (expo-sharing). New exportable data = a new entry in `CONJUNTOS` + a builder in `montarTabelas`.

`src/estilos/tema.js` holds the tokens (`Cores`, `Espaco`, `Raio`, `Texto`, `corPorPapel`, `comAlfa`, `sombra`) — reuse rather than hardcoding colors or spacing.
