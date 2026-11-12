# Easy Class

Aplicativo para escolas: o professor faz a **chamada**, lança **notas e menções**, mantém o
**diário de classe**, monta **grupos de trabalho** e acompanha o **boletim** de cada turma; a
coordenação cadastra turmas, alunos e professores; a administração gerencia as escolas da rede.

O projeto tem duas partes, instaladas e executadas separadamente:

| Pasta | O que é | Tecnologia |
|---|---|---|
| `backend/` | API REST + banco de dados | Node.js, Express, MySQL |
| `frontend/` | Aplicativo de celular (Android/iOS) | Expo (React Native), aberto pelo **Expo Go** |

## Funcionalidades

**Professor(a)** — abas Início · Agenda · Alunos · Mais
- **Início** com o que pede atenção hoje: chamada de cada turma, correções pendentes e próximas avaliações.
- **Chamada diária**: todos começam presentes, um toque marca falta e segurar justifica. Dá para navegar entre os dias.
- **Diário de classe**: conteúdo de cada aula, com data, observações e link de material.
- **Avaliações** com data, trimestre e peso; cadastro, edição e reordenação de questões.
- **Lançamento de notas** marcando certo/errado por questão. A nota é calculada, a menção é sugerida pela escala da escola e a observação vem pronta para editar.
- **Correção rápida**: "Corrigir próximo pendente" e avanço automático para o próximo aluno.
- **Boletim por trimestre**: média ponderada, frequência e situação de cada aluno.
- **Perfil do aluno**: médias, frequência, histórico de notas e contato com o responsável (ligar, WhatsApp ou e-mail).
- **Grupos de trabalho** por turma: criar, renomear, escolher os integrantes (o app avisa quem já está em outro grupo) e excluir.
- Feedbacks e ocorrências, lista de alunos, colegas da escola, tipos de avaliação e escala de menções.

**Coordenação** — abas Painel · Turmas · Alunos · Professores · Mais
- **Painel com alertas**: turmas sem professor, alunos sem turma, frequência abaixo de 75% e alunos abaixo da média.
- Desempenho de cada turma, com acesso ao boletim.
- Cadastro de professores (com redefinição de senha), alunos (com responsável e telefone), turmas e disciplinas.
- Tipos de avaliação e escala de menções da escola.

**Administração** — abas Painel · Escolas · Coordenação · Mais
- **Painel da rede** comparando as escolas, com alerta de escola sem coordenação.
- Cadastro de escolas e de coordenadores.
- As ferramentas da coordenação em qualquer escola, escolhendo a escola em cada cadastro.

**Todos os perfis**
- Trocar a própria senha e ajustar as preferências do aparelho.
- **Exportar** boletim, notas, chamada, avaliações, diário, alunos, turmas e professores em PDF, planilha (CSV, abre no Excel) ou JSON, pela folha de compartilhamento do celular.
- Configurar o endereço do servidor na tela de login.


## 1. Pré-requisitos

No computador:

- **Node.js 20.19 ou mais recente** — recomendado o 22 LTS (`node -v` para conferir) — <https://nodejs.org>
- **MySQL 8** (ou MariaDB 10.6+) rodando — pode ser o MySQL Server instalado junto com o MySQL Workbench.
  Anote o usuário e a senha do MySQL.

No celular:

- App **Expo Go** compatível com o **SDK 54** (é o SDK usado por este projeto).
  - **iPhone:** o Expo Go da App Store funciona.
  - **Android:** se o Expo Go da Play Store reclamar de versão ("Project is incompatible with
    this version of Expo Go"), instale o Expo Go do SDK 54 em <https://expo.dev/go>.
- O celular e o computador precisam estar **na mesma rede Wi-Fi**.

## 2. Backend (API + banco)

```bash
cd backend
npm install
```

Copie o modelo de configuração e ajuste `DB_USUARIO` e `DB_SENHA` com os dados do seu MySQL:

```bash
cp .env.example .env      # no Windows (cmd): copy .env.example .env
```

Crie o banco com os dados de exemplo e suba a API:

```bash
npm run db:setup   # cria o banco "easy_class", as tabelas e os dados de exemplo
npm run dev        # API em http://localhost:3333 (reinicia sozinha ao editar o código)
```

> ⚠️ `npm run db:setup` **apaga o banco `DB_NOME` inteiro** e recria as tabelas e os dados de
> exemplo. Use-o para começar do zero.

Para conferir se a API está no ar, abra <http://localhost:3333/health> no navegador do
computador — deve aparecer `{"sucesso":true,"status":"ok"}`.

## 3. Aplicativo (Expo Go)

Em outro terminal, com a API rodando:

```bash
cd frontend
npm install
npm start
```

Vai aparecer um **QR code** no terminal:

- **Android:** abra o Expo Go e use "Scan QR code".
- **iPhone:** aponte a câmera para o QR code e toque no link do Expo Go.

O app descobre sozinho o endereço da API (o IP do computador, porta 3333). Se a tela de login
avisar que não encontrou o servidor, toque em **"Servidor: ..."** no rodapé do login e digite o
IP do computador com a porta, por exemplo `192.168.0.10:3333`.
(Para descobrir o IP: `ipconfig` no Windows; `ip addr` no Linux; Ajustes › Wi-Fi no macOS.)

## 4. Logins de exemplo

Todos com a senha **`123456`**:

| Perfil | E-mail | Escola |
|---|---|---|
| Administração | `admin@easyclass.com` | toda a rede |
| Coordenação | `coordenacao@easyclass.com` | Easy Class Escola Modelo |
| Professor(a) | `professor@easyclass.com` | Easy Class Escola Modelo (turma 9º Ano A) |
| Professor(a) | `rafael.souza@easyclass.com`, `camila.nogueira@easyclass.com` | Easy Class Escola Modelo |
| Coordenação | `coordenacao@valeverde.easyclass.com` | Colégio Vale Verde |
| Professor(a) | `juliana.alves@valeverde.easyclass.com`, `thiago.martins@valeverde.easyclass.com` | Colégio Vale Verde |

Cada perfil abre uma área diferente do app. Cada escola só enxerga os próprios dados.

## 5. Roteiro rápido de teste

**Professor(a)** (`professor@easyclass.com`):
1. **Início** → toque na turma *9º Ano A*.
2. **Chamada**: todos começam presentes; toque num aluno para marcar falta, segure para justificar, salve.
3. **Avaliação** → crie uma prova (data, trimestre e peso). Segure a avaliação na lista → **Questões** → cadastre as questões.
4. Toque na avaliação → escolha um aluno → marque certo/errado por questão e salve a nota.
5. **Aula** → registre o conteúdo do dia no diário.
6. Aba **Grupos** → "Novo grupo" → escolha os integrantes.
7. **Boletim** → veja médias ponderadas, frequência e situação; exporte em PDF ou planilha (ícone de compartilhar).

**Coordenação** (`coordenacao@easyclass.com`): veja os alertas do **Painel**; cadastre um
professor, uma turma e um aluno; redefina a senha de um professor.

**Administração** (`admin@easyclass.com`): compare as escolas no **Painel**; cadastre uma
escola e um coordenador para ela.

**Todos:** **Mais** → *Perfil, senha e preferências* para trocar a própria senha e ajustar o aparelho.

O detalhamento das funções de cada perfil está em [`docs/funcionalidades-por-perfil.md`](docs/funcionalidades-por-perfil.md).

## 6. Problemas comuns

| Sintoma | Solução |
|---|---|
| `npm run db:setup` → "Access denied" | Usuário/senha do MySQL errados no `backend/.env`. |
| `db:setup` → "ECONNREFUSED" | O MySQL não está rodando, ou a porta (`DB_PORTA`) está errada. |
| Login: "não foi possível conectar ao servidor" | A API está rodando? O celular está no mesmo Wi-Fi? Confira o endereço em "Servidor: ..." no login. No **Windows**, libere o Node.js no Firewall (redes privadas) ou a porta 3333. |
| A API responde "Sem conexão com o banco de dados" | Rode `npm run db:setup` e confira o `.env`. |
| Expo Go: "incompatible with this version of Expo Go" | Instale o Expo Go do SDK 54 (<https://expo.dev/go>). |
| QR code não abre / fica carregando | Rede da escola/empresa pode bloquear conexões entre aparelhos; tente outro Wi-Fi ou o roteador do celular. |
| Quero voltar aos dados iniciais | `cd backend && npm run db:setup` (apaga tudo e recria). |

## Estrutura

```
backend/
  .env.example             modelo de configuração (copie para .env)
  src/servidor.js          entrada da API
  src/rotas/, controladores/, middlewares/, util/crud.js (CRUD genérico com escopo por escola)
  src/sql/easy_class_mysql.sql   esquema + dados de exemplo
frontend/
  app/                     rotas (Expo Router) — cada arquivo reexporta uma tela
  src/telas/, componentes/, contextos/, util/
docs/funcionalidades-por-perfil.md
```
