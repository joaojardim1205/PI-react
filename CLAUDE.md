# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Easy Class — a school evaluation/grading app with two independent npm projects:

- `backend/` — Express + MySQL REST API (CommonJS).
- `frontend/` — Expo / React Native app using Expo Router, targeting web + Android + iOS.

The whole codebase (variables, functions, routes, table/column names, JSON keys) is written in **Portuguese**. Keep new code consistent with this — do not introduce English identifiers into existing modules.

## Commands

### Backend (`cd backend`)
```bash
npm run dev            # start API with --watch on http://localhost:3333
npm start               # start API without watch
npm run db:setup        # (re)create MySQL schema/seed data from src/sql/easy_class_mysql.sql
npm run db:seed-senhas   # regenerate bcrypt password hashes for seed users
```
No test suite or linter is configured in `backend/package.json`.

Backend config is via `backend/.env` (gitignored): `PORTA`, `CORS_ORIGEM`, `DB_HOST`, `DB_PORTA`, `DB_USUARIO`, `DB_SENHA`, `DB_NOME`, `JWT_SEGREDO`, `JWT_EXPIRACAO`.

### Frontend (`cd frontend`)
```bash
npm start            # expo start (choose platform interactively)
npm run web           # expo start --web
npm run android        # expo start --android
npm run ios            # expo start --ios
```
No test suite or linter is configured in `frontend/package.json`. The API base URL can be overridden with `EXPO_PUBLIC_API_URL`; otherwise it defaults to `http://10.0.2.2:3333` on Android emulator or `http://localhost:3333` elsewhere (see `frontend/src/servicos/api.js`).

There is no root-level `package.json`/workspace — `backend` and `frontend` are run and installed independently.

## Backend architecture

Layered Express app, entry point `backend/src/servidor.js`:

- `src/config/bancoDados.js` — single `mysql2` connection pool (`pool`) plus a `consultar()` helper; all DB access goes through this pool.
- `src/rotas/index.js` — mounts every route module under `/api/*`.
- `src/middlewares/autenticacao.js` — `autenticar` (verifies JWT from `Authorization: Bearer <token>`, sets `req.usuario`) and `autorizar(...papeis)` (role gate). Roles are `ADMIN`, `COORDENADOR`, `PROFESSOR`.
- `src/util/resposta.js` — response helpers: `ok(res, dados, status)`, `erro(res, mensagem, status)`, and `assincrono(fn)` to wrap async handlers so rejections reach the error middleware. Every successful response has the shape `{ sucesso: true, dados }`; every error is `{ sucesso: false, erro }`.
- `src/middlewares/tratarErro.js` — final error-handling middleware.

### Generic CRUD factory (the key pattern)

Most resources (`instituicoes`, `disciplinas`, `turmas`, `grupos`, `tipos-avaliacao`, `mencoes`, `avaliacoes`, `questoes`, `feedbacks`, `progresso`, `relatorios`) are **not** hand-written controllers. They come from `criarCrud(tabela, campos, opcoes)` in `src/util/crud.js`, wired to routes by `montarCrud()` in `src/rotas/entidadesRotas.js`:

- `campos` is the allow-list of writable columns; only these are read from `req.body`.
- If `campos` includes `instituicao_id`, the factory auto-scopes list/get/update/delete to the caller's `req.usuario.instituicaoId` for any non-`ADMIN` user, and blocks cross-institution writes.
- `opcoes.camposObrigatorios` — required fields, validated on create.
- `opcoes.apenasAtivos` / `opcoes.remocaoLogica` — soft-delete support (e.g. `turmas.ativa`): delete flips a flag instead of removing the row, and list excludes inactive rows unless `?incluir_inativos` is passed.
- `opcoes.papeisAlteracao` — which roles may create/update/delete (default `['ADMIN','COORDENADOR','PROFESSOR']`); read (`GET`) always just requires authentication.

When adding a new simple resource, prefer adding an entry to `entidadesRotas.js` via `montarCrud()` over writing a bespoke controller. Write a dedicated controller (like `alunosControlador.js`, `desempenhoControlador.js`, `dadosIniciaisControlador.js`) only when the endpoint needs logic beyond plain CRUD (aggregation, upserts, cross-table joins).

`src/rotas/dadosIniciaisRotas.js` → `/api/dados-iniciais` is a single aggregating endpoint the frontend calls once per session to bulk-load professores/alunos/instituicoes/turmas/avaliacoes/resultados/tiposAvaliacao/mencoes (see `ContextoDados` below) — extend it when the frontend needs another collection preloaded.

DB schema lives entirely in `backend/src/sql/easy_class_mysql.sql` (MySQL DDL + seed data); there is no migration tool, so schema changes must be hand-edited there and re-applied with `npm run db:setup`.

## Frontend architecture

Expo Router (file-based routing) app. Two parallel trees:

- `frontend/app/` — route files only. Each route file re-exports a screen component from `src/telas/`, e.g. `app/professor/turma/[turmaId].js` is just `export { default } from '../../../src/telas/professor/TelaTurma';`. **Route params come from the filename** (`[turmaId]`, `[avaliacaoId]`, `[alunoId]`), read in the screen via `useLocalSearchParams()`.
- `frontend/src/telas/` — actual screen implementations, split into `telas/admin/*` (coordinator/admin area) and `telas/professor/*` (teacher area), plus a couple of shared screens (`TelaLogin.js`, `TelaPerfil.js`) directly under `telas/`.

`app/_layout.js` is the root layout and acts as an auth guard (`Guarda`): it reads `useAutenticacao()` and redirects based on auth state and current path — unauthenticated users are forced to `/login`; authenticated `admin` users are kept out of `/professor/*` and redirected to `/admin/painel`; authenticated `professor` users are kept out of `/admin/*` and redirected to `/professor/inicio`. New top-level route groups need a corresponding branch here.

Two React contexts wrap the whole app (see `app/_layout.js` provider order — Autenticacao must be outermost since Dados depends on it):

- `ContextoAutenticacao` (`src/contextos/ContextoAutenticacao.js`) — login/logout, persists JWT via `AsyncStorage`/`servicos/api.js`, exposes `usuario` with a **frontend-only role**: backend `role: 'PROFESSOR'` → frontend `papel: 'professor'`, anything else (`ADMIN`/`COORDENADOR`) → `papel: 'admin'`. If a `COORDENADOR` role is ever added to the backend, this mapping in `normalizarUsuario()` is the single place that decides which UI area it lands in.
- `ContextoDados` (`src/contextos/ContextoDados.js`) — fetches `/api/dados-iniciais` once on login and holds all app data client-side (professores, alunos, instituicoes, turmas, avaliacoes, resultados, tiposAvaliacao, mencoes) plus `buscar*`/`adicionar*`/`remover*`/`atualizar*` helpers. Mutating helpers call the API then patch local state instead of refetching — keep that pattern when adding new mutations. Every `normalizar*()` function in this file maps snake_case API fields to camelCase and must be updated together with the corresponding backend CRUD `campos` list.

`src/servicos/api.js` is the only HTTP client: `requisitar()` attaches the JWT bearer token, unwraps `{ sucesso, dados }`/`{ sucesso, erro }`, and throws an `Error` with `.status` (HTTP status) or `.semConexao` (network failure) set — callers branch on these.

`src/estilos/tema.js` holds the shared color/style tokens (`Cores`, etc.) — reuse rather than hardcoding colors in screens/components.
