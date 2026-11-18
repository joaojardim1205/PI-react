# Funcionalidades do Easy Class

O Easy Class é uma plataforma **mobile** (Android/iOS pelo Expo Go) para tirar a burocracia
do trabalho do professor e dar à escola e à rede uma visão clara do desempenho e da frequência
dos alunos. A versão web (`npm run web`) existe só como alternativa ("plano B").

O documento está dividido em:

1. [Visão geral e perfis](#1-visão-geral-e-perfis)
2. [Mapa de funcionalidades × perfis](#2-mapa-de-funcionalidades--perfis)
3. [Funções do sistema como um todo](#3-funções-do-sistema-como-um-todo)
4. [Professor](#4-professor-professor)
5. [Coordenação](#5-coordenação-coordenador)
6. [Administração](#6-administração-admin)
7. [Comum a todos os perfis](#7-comum-a-todos-os-perfis)
8. [Permissões no servidor](#8-permissões-no-servidor)
9. [Histórico de mudanças e próximos passos](#9-histórico-de-mudanças-e-próximos-passos)

---

## 1. Visão geral e perfis

Há um **login único**: o servidor informa o perfil do usuário e o app abre sozinho a área
certa, cada uma com sua barra de abas inferior.

| Perfil | Quem é | Alcance | Abas |
|---|---|---|---|
| **Professor** (`PROFESSOR`) | Docente | As próprias turmas, na própria escola | Início · Agenda · Alunos · Mais |
| **Coordenação** (`COORDENADOR`) | Coordenador pedagógico | Toda a sua escola | Painel · Turmas · Alunos · Professores · Mais |
| **Administração** (`ADMIN`) | Gestão da rede | Todas as escolas | Painel · Escolas · Coordenação · Mais |

A administração também usa todas as telas da coordenação, escolhendo em qual escola trabalhar.

---

## 2. Mapa de funcionalidades × perfis

✅ = disponível · 👁 = só consulta · — = não se aplica

| Funcionalidade | Professor | Coordenação | Administração |
|---|:-:|:-:|:-:|
| Painel / início com alertas | ✅ (do dia) | ✅ (da escola) | ✅ (da rede) |
| Chamada diária | ✅ | — | — |
| Diário de classe | ✅ | — | — |
| Avaliações e questões | ✅ | — | — |
| Lançar notas e menções | ✅ | — | — |
| Agenda de avaliações | ✅ | — | — |
| Boletim da turma | ✅ (suas turmas) | ✅ (toda a escola) | ✅ (qualquer escola) |
| Perfil do aluno, feedbacks e contato com responsável | ✅ | — | — |
| Grupos de trabalho | ✅ | — | — |
| Criar/editar turma | ✅ (rápido: nome, série, período) | ✅ (completo) | ✅ (completo) |
| Desativar turma | — | ✅ | ✅ |
| Cadastro de alunos | — | ✅ | ✅ |
| Cadastro de professores | 👁 (Colegas) | ✅ | ✅ |
| Cadastro de disciplinas | — | ✅ | ✅ |
| Tipos de avaliação e escala de menções | ✅ | ✅ | ✅ (por escola) |
| Cadastro de coordenadores | — | — | ✅ |
| Cadastro de escolas | — | — | ✅ |
| Exportar dados (PDF, CSV, JSON, imprimir) | ✅ (suas turmas) | ✅ (escola) | ✅ (rede) |
| Trocar a própria senha e preferências | ✅ | ✅ | ✅ |

---

## 3. Funções do sistema como um todo

Funções que não pertencem a uma tela só e valem para todo o app.

### 3.1 Acesso e sessão

- **Login único** por e-mail e senha; o perfil vem do servidor e decide a área aberta.
- **Sessão persistente**: o token fica salvo no aparelho; ao reabrir o app o usuário continua logado.
- **Sessão expirada** (erro 401) desconecta o usuário e volta para o login.
- **Proteção de rotas por perfil**: cada área só abre para o seu perfil (a coordenação também
  abre para a administração); telas de perfil e exportação abrem para qualquer usuário logado.
- **Endereço do servidor** descoberto sozinho: o app usa o IP da máquina que roda o Expo (é o que
  faz o Expo Go funcionar no celular). Celular e servidor precisam estar na mesma rede.

### 3.2 Dados e sincronização

- **Carga única ao entrar**: o app baixa de uma vez tudo o que o perfil pode ver (turmas, alunos,
  avaliações, notas, chamadas, diário, grupos, régua de avaliação etc.).
- **Atualização local**: ao salvar, o app grava no servidor e atualiza a tela na hora, sem recarregar tudo.
- **Puxar para atualizar** em qualquer tela recarrega os dados do servidor.
- **Avisos** de sucesso e erro em mensagens rápidas (toasts) e faixa de erro quando o servidor não responde.
- **Proteção contra perda de dados**: chamada e lançamento de nota perguntam antes de sair sem salvar;
  exclusões pedem confirmação.

### 3.3 Regras de avaliação (iguais em todo o app)

| Regra | Como funciona |
|---|---|
| **Nota de um resultado** | Nota digitada manualmente tem prioridade; sem ela, a nota é o % de questões certas convertido para 0–10 (ex.: 7 de 10 certas = 7,0). |
| **Menção** | Sugerida pela faixa de nota da escala configurada pela escola (ex.: ND, ED, D, PD). |
| **Média** | Ponderada pelo **peso** de cada avaliação, por trimestre (1º, 2º, 3º) ou do ano todo. |
| **Média de aprovação** | 6,0 — abaixo disso o aluno aparece em alerta. |
| **Frequência mínima** | 75% — abaixo disso o aluno aparece em alerta. |
| **Frequência** | Calculada das chamadas salvas; falta justificada é registrada com o motivo. |
| **Observação humanizada** | Texto sugerido a partir da nota e dos acertos (editável; pode ser desligado nas preferências). |
| **Cores da nota** | Verde, amarelo ou vermelho conforme a faixa, em boletins, listas e lançamento. |

### 3.4 Exportação

Disponível na tela **Exportar dados** (menu Mais) e por atalho no cabeçalho de boletim, chamada,
notas, agenda e turma.

- **O que exportar** (vários ao mesmo tempo): boletim, notas, chamada, avaliações (agenda),
  diário de classe, alunos, turmas e professores (este último não aparece para o professor).
- **De quais turmas**: todas (para o professor, "minhas turmas") ou uma só.
- **Formatos**:
  - **PDF** — para enviar ou arquivar;
  - **Imprimir** — impressora ou "Salvar como PDF";
  - **Planilha (CSV)** — separada por `;` e com acentos corretos no Excel, Google Planilhas e Numbers;
  - **JSON** — backup ou importação em outros sistemas.
- O arquivo sai pela **folha de compartilhamento** do celular (WhatsApp, e-mail, Google Drive,
  "Salvar em Arquivos"...). Na versão web o arquivo é baixado e o PDF abre a janela de impressão.

### 3.5 Segurança e integridade

- Toda requisição exige login (token JWT); senhas são guardadas com hash (bcrypt).
- **Isolamento por escola**: professor e coordenação só leem e alteram dados da própria escola —
  inclusive avaliações, questões, notas, diário, feedbacks e grupos, que pertencem à escola pela turma.
- Ao gravar, turma, aluno, avaliação, diário e feedback só aceitam professor, disciplina, tipo de
  avaliação e turma **da mesma escola**.
- **Remoção lógica**: desativar turma, aluno ou usuário esconde o registro sem apagar o histórico
  (notas, chamadas e diário continuam valendo).
- **Reativação automática**: recadastrar um aluno com a mesma matrícula ou um usuário com o mesmo
  e-mail reativa o cadastro antigo, em vez de dar "registro duplicado".
- Ninguém desativa a própria conta; a coordenação só gerencia **professores** da sua escola.
- Dados inválidos retornam erro com mensagem clara (400), em vez de erro interno.

### 3.6 Navegação

- Barra de abas inferior por área; telas de detalhe (turma, chamada, boletim, notas...) abrem por cima.
- Botão **voltar** seguro: se não houver tela anterior (app reaberto direto num detalhe), leva à tela inicial do perfil.
- Ao entrar ou sair da conta, o app leva automaticamente à tela inicial certa (ou ao login).

---

## 4. Professor (`PROFESSOR`)

### 4.1 Início

- Saudação com a data de hoje e contadores: **turmas**, **alunos** e **notas a corrigir**.
- **Minhas turmas**: cada turma com série, período e número de alunos, e dois atalhos:
  - **Fazer chamada** (vira "Chamada feita" quando a chamada do dia já foi salva);
  - **Boletim**.
- **Correções pendentes**: avaliações já aplicadas que ainda têm alunos sem nota ("faltam X de Y").
- **Próximas avaliações**: as dos próximos 14 dias, com o prazo ("amanhã", "em 3 dias"...).
- **Nova avaliação** (botão no cabeçalho) e **Nova turma** rápida (nome, série, período).

### 4.2 Turma

Aberta pelo Início. Mostra **alunos, média geral e frequência** da turma e atalhos para
chamada, boletim, nova avaliação e registrar aula. O cabeçalho permite **editar a turma**
(nome, série, período) e **exportar** os dados dela. Conteúdo em quatro abas:

| Aba | O que faz |
|---|---|
| **Avaliações** | Lista com data, tipo, trimestre e "notas lançadas/total". Toque abre o lançamento; segurar abre o menu: lançar notas, questões, editar, excluir (apaga também as notas). |
| **Alunos** | Matrícula, % de presença e média de cada aluno; toque abre o perfil do aluno. |
| **Diário** | Ver [Diário de classe](#44-diário-de-classe). |
| **Grupos** | Ver [Grupos de trabalho](#410-grupos-de-trabalho). |

### 4.3 Chamada diária

- Todos começam **presentes**; um toque marca **falta**.
- **Segurar** o aluno marca **falta justificada** com o motivo (atestado, atraso do transporte...).
- **Navegar entre dias** para lançar ou corrigir chamadas anteriores (pede para salvar antes de trocar de dia).
- Mostra o **histórico de presença** de cada aluno.
- **Salvar** grava a chamada inteira do dia de uma vez; sair sem salvar pede confirmação.
- **Exportar chamadas** pelo cabeçalho.

### 4.4 Diário de classe

- **Registrar aula** com data, título, descrição/observações e link de material.
- Toque na aula para **editar**; segurar para **excluir**.
- O link abre direto no navegador ou app correspondente.

### 4.5 Avaliações

- **Criar e editar** com: turma, título, tipo (prova, trabalho, seminário...), **data de aplicação**,
  **trimestre** (1º, 2º ou 3º), **peso na média** e descrição (conteúdos cobrados, orientações).
- Excluir uma avaliação apaga as notas lançadas nela (com confirmação).

### 4.6 Questões da avaliação

- **Cadastrar** questões com enunciado, **peso** e competência/habilidade (ex.: código BNCC).
  O peso fica registrado na questão, mas hoje não altera o cálculo da nota.
- Cadastro **em sequência**, sem fechar o formulário a cada questão.
- **Editar, reordenar e excluir** (excluir apaga também as marcações de certo/errado da questão).
- Com questões cadastradas, o lançamento vira **certo/errado por questão** e a nota é calculada sozinha.

### 4.7 Notas da avaliação

- Resumo: **lançadas, média e maior nota**.
- Filtro **Todos · Lançadas · Pendentes**.
- Botão **"Corrigir próximo pendente"** com a contagem de quem falta.
- Atalhos para editar a avaliação e **exportar as notas**.

### 4.8 Lançar nota de um aluno

- **Nota** (0–10), **menção** ou os dois, conforme o tipo de avaliação.
- **Certo/errado por questão** com placar de acertos; a nota é calculada pelo % de questões certas.
- **Menção sugerida** pela escala da escola a partir da nota (pode ser trocada).
- **Observação humanizada** pré-preenchida e editável (pontos fortes, o que melhorar, próximos passos).
- **Setas** para ir ao aluno anterior/seguinte; posição "X de Y".
- **Avanço automático**: ao salvar, abre o próximo aluno ainda sem nota (pode ser desligado nas preferências);
  avisa quando todos foram corrigidos.
- Sair com alterações não salvas pede confirmação.

### 4.9 Boletim da turma

- **Média ponderada** por aluno, por trimestre ou do **ano todo**, com as notas lançadas e a frequência.
- **Média da turma** e contagem de alunos **abaixo da média (6,0)** e com **frequência abaixo de 75%**.
- **Ordenar** por nome (A–Z), menor média ou menor frequência.
- Toque no aluno **expande** as notas de cada avaliação.
- **Exportar boletim** pelo cabeçalho.

### 4.10 Grupos de trabalho

- **Criar** grupo com nome e descrição (tema, data de entrega...).
- **Escolher integrantes** — avisa quem já está em outro grupo.
- Toque para **editar** (renomear, trocar integrantes); segurar para **excluir**.

### 4.11 Agenda de avaliações

- Avaliações de todas as turmas do professor, **agrupadas por mês**.
- Abas **Próximas · Realizadas**; filtros por **trimestre** (ou ano todo) e por **turma**.
- **Nova avaliação** e **exportar agenda** pelo cabeçalho.

### 4.12 Alunos

- Lista de todos os alunos das turmas do professor, com **busca por nome ou matrícula**,
  **filtro por turma**, média e frequência.

### 4.13 Perfil do aluno

- **Desempenho**: médias por trimestre e frequência.
- **Histórico de notas** de todas as avaliações.
- **Contato com o responsável**: **ligar**, **WhatsApp** ou **e-mail** com um toque.
- **Feedbacks e ocorrências** classificados como **geral, elogio ou atenção**: registrar e excluir.

### 4.14 Menu Mais

- **Tipos de avaliação e menções** — ver [7.3](#73-régua-de-avaliação-tipos-e-menções).
- **Colegas**: professores da escola com disciplina e turmas de cada um; busca por nome ou
  disciplina; toque para enviar e-mail.
- **Exportar dados**, **Meu perfil** e **Sair** — ver [Comum a todos](#7-comum-a-todos-os-perfis).

---

## 5. Coordenação (`COORDENADOR`)

### 5.1 Painel

- Contadores da escola: **turmas, alunos e professores**.
- **Precisa de atenção** — alertas que levam direto à tela onde se resolve:
  - turmas sem professor;
  - alunos sem turma;
  - alunos com frequência abaixo de 75%;
  - alunos abaixo da média.
- "Tudo em dia" quando não há pendências.
- **Turmas** com professor, média e frequência; toque abre o **boletim** da turma.

### 5.2 Cadastros

Todos os cadastros têm **lista com busca**, formulário em folha inferior para **criar e editar**,
e remoção/desativação com confirmação.

| Cadastro | Campos | Observações |
|---|---|---|
| **Turmas** | Nome, série, período, ano letivo, disciplina, professor responsável, observações | **Desativar** esconde a turma sem perder notas, chamadas e diário. |
| **Alunos** | Nome completo, matrícula, e-mail, turma, responsável, telefone do responsável | Recadastrar a mesma matrícula reativa o aluno. |
| **Professores** | Nome completo, e-mail (login), disciplina principal, senha | Senha inicial padrão `123456` se ficar em branco; na edição, **redefinir senha** (fluxo de "esqueci minha senha"). Lista mostra as turmas de cada um. **Desativar** tira o acesso, mantendo turmas e notas. |
| **Disciplinas** | Nome, descrição (ementa, carga horária...) | — |

### 5.3 Menu Mais

- **Disciplinas** e **Tipos de avaliação e menções** — ver [7.3](#73-régua-de-avaliação-tipos-e-menções).
- **Exportar dados** de toda a escola, **Meu perfil** e **Sair**.

---

## 6. Administração (`ADMIN`)

### 6.1 Painel da rede

- Contadores da rede: **escolas, alunos e professores**.
- **Comparativo entre escolas**: turmas, alunos, professores e média de cada uma.
- Alerta de **escola sem coordenação**.
- **Ferramentas da coordenação**: atalhos para os painéis e cadastros da gestão escolar.

### 6.2 Cadastros exclusivos

| Cadastro | Campos |
|---|---|
| **Escolas** | Nome, endereço, telefone, e-mail, cor de identificação |
| **Coordenação** | Nome completo, e-mail (login), senha, escola |

### 6.3 Ferramentas da coordenação em qualquer escola

- Acesso a **todas as telas da coordenação** (painel, turmas, alunos, professores, disciplinas,
  boletins, régua de avaliação), vendo os dados de **todas as escolas**.
- Nos cadastros, um campo **Escola** escolhe em qual escola o registro será gravado.
- Pode gerenciar usuários de qualquer perfil (professores e coordenadores).
- Exportação com dados de toda a rede.

---

## 7. Comum a todos os perfis

### 7.1 Login

- E-mail e senha.

### 7.2 Meu perfil

- **Alterar senha** (senha atual, nova senha e confirmação).
- **Preferências deste aparelho**:
  - **Sugerir observação automática** ao lançar a nota;
  - **Avançar para o próximo aluno** ao salvar uma nota;
  - **Confirmar antes de sair da conta**.

### 7.3 Régua de avaliação (tipos e menções)

- **Tipos de avaliação**: nome, descrição, **como é avaliado** (nota 0–10, menção ou nota e menção),
  cor e ícone. Criar, editar e excluir.
- **Escala de menções**: código (ex.: PD), nome (ex.: Plenamente desenvolvido) e **faixa de nota**
  (de/até) usada para sugerir a menção a partir da nota. Criar, editar e excluir.
- A administração escolhe a **escola** cuja régua está editando.

### 7.4 Sair

- **Sair da conta** (com confirmação, se a preferência estiver ligada).

---

## 8. Permissões no servidor

Resumo do que a API permite a cada perfil (o app só mostra o que o perfil pode fazer).

| Recurso | Ler | Criar / alterar / remover |
|---|---|---|
| Escolas | Todos (a própria escola; admin vê todas) | Só administração |
| Usuários (professores, coordenadores) | Todos, da própria escola | Administração (qualquer um) e coordenação (só professores da sua escola) |
| Turmas, alunos, disciplinas | Todos, da própria escola | Todos os perfis, na própria escola (turmas e alunos com remoção lógica) |
| Avaliações, questões, notas, diário, feedbacks, grupos, chamadas | Todos, da própria escola | Todos os perfis, na própria escola |
| Tipos de avaliação e menções | Todos, da própria escola | Todos os perfis, na própria escola |
| Própria senha | — | Qualquer usuário logado |

Rotas especiais: `PUT /api/frequencias/chamada` (substitui a chamada de um dia inteiro numa
transação), `PUT /api/grupos/:id/alunos` (substitui os integrantes de um grupo),
`POST /api/desempenhos` (grava ou atualiza nota + certo/errado por questão),
`PUT /api/auth/senha` (troca da própria senha) e `GET /api/dados-iniciais` (carga única ao entrar).

---

## 9. Histórico de mudanças e próximos passos

### Revisão 2.0

- **Início do professor** passou a mostrar o que pede atenção hoje (antes listava "instituições",
  um passo a mais sem sentido para quem só tem uma escola).
- Novos: **chamada diária**, **diário de classe** com data (antes "conteúdos" sem data), **agenda**,
  **boletim por trimestre**, **correção rápida**, **grupos de trabalho**, **contato com o responsável**,
  **exportação**, **troca de senha**, **painéis com alertas** da coordenação e da rede.
- Avaliações com **data, trimestre e peso** escolhidos (antes: sempre hoje, 1º trimestre e peso 1).
- **Menção sugerida pela escala da escola** (antes usava limites fixos no código).
- Administração passou a **escolher a escola** nos cadastros (antes gravava sempre na própria).
- **Endereço do servidor** descoberto no Expo Go (antes só funcionava em emulador).
- Botão "notificações", que não fazia nada, foi removido.

### Revisão final (entrega para testes)

- Segurança: dados de avaliações, questões, notas, diário e feedbacks isolados por escola
  (antes qualquer usuário logado alcançava outra escola); a coordenação só altera professores
  (antes conseguia trocar a senha do admin); ninguém desativa a própria conta.
- Recadastro de aluno/usuário removido **reativa** o cadastro.
- Valores inválidos retornam erro 400 com mensagem.
- Voltar sem tela anterior leva à tela inicial do perfil (antes gerava erro de navegação).

### Próximos passos

- 📋 **Portal do aluno/responsável**: hoje só há login para a equipe da escola.
- 📋 **Notificações push** (lembrete de chamada e de correção).
- 📋 **Modo offline**: lançar chamada e notas sem rede e sincronizar depois.
- 📋 Reativar pelo app uma turma desativada (hoje só pela API: `PUT /api/turmas/:id` com `ativa: 1`).
