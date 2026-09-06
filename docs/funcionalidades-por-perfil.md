# Funcionalidades por perfil de usuário — Easy Class

Este documento descreve o que cada perfil de usuário **deveria** ter num sistema de
gestão escolar real, e qual é a situação atual de cada funcionalidade no Easy Class.

Legenda: ✅ já existia antes desta revisão · 🆕 implementado nesta revisão · 📋 planejado (fora de escopo por ora).

O sistema tem três perfis de login (`ADMIN`, `COORDENADOR`, `PROFESSOR` no banco de
dados), mapeados para três áreas do app: **Administração**, **Coordenação** e
**Professor**.

---

## Administração (`ADMIN`)

Numa rede de ensino real, a administração cuida da gestão **entre escolas**: cadastra
as instituições, define quem coordena cada uma, e enxerga a rede como um todo — sem
entrar no dia a dia pedagógico de uma escola específica (isso é papel da coordenação).

| Funcionalidade | Status |
|---|---|
| Cadastrar/editar/remover instituições (escolas da rede) | ✅ |
| Cadastrar/editar/remover coordenadores e vinculá-los a uma instituição | ✅ |
| Painel com visão consolidada (total de instituições, professores, alunos, turmas) | ✅ |
| Acessar as ferramentas de coordenação de qualquer instituição (turmas, disciplinas, avaliação/menções, professores, alunos) | 🆕 (herdado automaticamente ao dar essas ferramentas à coordenação — ver abaixo) |
| Relatórios comparativos entre instituições da rede | 📋 — depende de `relatorios`/`progresso_aluno`, que ainda não têm nenhuma tela (ver "Próximos passos") |

---

## Coordenação (`COORDENADOR`)

A coordenação é quem monta a estrutura acadêmica de **uma** instituição: contrata e
aloca professores, organiza turmas e disciplinas, define a régua de avaliação da
escola (tipos de prova, escala de menções) e acompanha alunos e matrículas.

| Funcionalidade | Status |
|---|---|
| Cadastrar/editar/remover professores da instituição | ✅ |
| Cadastrar/editar/remover alunos e matriculá-los numa turma | ✅ |
| Painel com estatísticas da instituição (professores, alunos, turmas) | ✅ |
| **Cadastrar/editar disciplinas oferecidas pela instituição** | 🆕 — não existia nenhuma tela em lugar nenhum do app, apesar do back-end já ter o CRUD pronto |
| **Montar a grade de turmas**: criar/editar turma com série, ano letivo, período, disciplina e professor responsável; desativar turma sem perder histórico | 🆕 — antes só o professor podia criar turma, sem escolher disciplina nem professor (o oposto do papel real da coordenação) |
| **Configurar tipos de avaliação e escala de menções da instituição** | 🆕 — antes só existia sob a área do professor; agora a coordenação também acessa (`/coordenacao/avaliacao-config`) |
| Gerenciar grupos de trabalho dentro de uma turma | 📋 — a tabela `grupos` existe no banco, mas a associação aluno↔grupo (`aluno_grupo`) não tem nenhuma rota no back-end ainda |
| Gerar relatórios por turma/disciplina/aluno | 📋 — a tabela `relatorios` existe e tem CRUD, mas nada gera conteúdo automaticamente; ficaria como um resumo em texto sem análise real |
| Acompanhar o progresso consolidado do aluno por período (boletim) | 📋 — a tabela `progresso_aluno` existe mas nada a preenche; hoje o histórico de notas por avaliação (`TelaHistorico`/`TelaPerfilAluno`) já cobre boa parte dessa necessidade |

---

## Professor (`PROFESSOR`)

O professor vive o ciclo de sala de aula: organiza suas turmas, cria avaliações com
questões, lança nota/menção por aluno (inclusive por questão), publica conteúdos e
acompanha o desempenho de cada aluno com uma observação humanizada.

| Funcionalidade | Status |
|---|---|
| Ver as turmas das suas instituições | ✅ |
| Criar/editar turma rapidamente (sem escolher disciplina/professor) | ✅ — mantido como atalho rápido; a gestão completa agora também existe na coordenação |
| Criar avaliação numa turma, escolhendo o tipo | ✅ |
| **Editar uma avaliação já criada** (título, tipo) | 🆕 — antes só dava para criar ou excluir |
| **Cadastrar, editar, excluir e reordenar as questões de uma avaliação** | 🆕 — antes não existia nenhuma tela para isso; a lista "Desempenho por questão" em `TelaResultadoAluno` ficava sempre vazia |
| **Lançar nota/menção por aluno, agora marcando certo/errado questão a questão** (o percentual de acerto é calculado a partir disso) | 🆕 — a lista de questões já aparecia, mas era só leitura e nunca era enviada ao salvar |
| Lançar faltas e observação humanizada (gerada automaticamente ou editada à mão) | ✅ |
| Criar tipos de avaliação personalizados (prova, trabalho, seminário...) | ✅ |
| **Gerenciar a escala de menções (criar, editar, excluir)** | 🆕 — antes só dava para criar uma menção às pressas, dentro da tela de lançar nota; não existia edição nem exclusão em lugar nenhum, e o link "Escala de menções" apontava para uma tela sem essa opção |
| Publicar conteúdos/materiais para a turma | ✅ |
| **Editar um conteúdo já publicado** | 🆕 — antes só dava para criar ou excluir |
| Ver perfil do aluno com histórico de notas e feedbacks | ✅ |
| Escrever feedback textual para o aluno | ✅ |
| **Ver histórico de avaliações corrigidas só das suas próprias turmas** | 🆕 — antes mostrava os resultados de todas as turmas da instituição, inclusive de outros professores |
| Ver outros professores da instituição, agora com as turmas que cada um leciona | 🆕 (reforço) — antes era só uma lista estática de nomes |
| **Preferência "confirmar ao sair sem salvar" com efeito real** | 🆕 — o toggle existia mas não fazia nada; agora controla se o app pede confirmação ao sair |
| **Preferência "observação automática" com efeito real** | 🆕 — o toggle existia mas não fazia nada; agora controla se a observação é pré-preenchida ao abrir o lançamento de nota |
| Receber notificações (lembretes de correção, etc.) | 📋 — o toggle continua salvo mas inerte; não há sistema de notificações no app para ligar a ele |

---

## Próximos passos (fora de escopo nesta revisão)

- **`grupos`/`aluno_grupo`** — trabalho em grupo dentro da turma. A tabela existe, mas
  falta a rota de associação aluno↔grupo no back-end antes de dar para construir a UI.
- **`relatorios`** — hoje é só uma tabela de texto livre com CRUD; para ter valor real
  precisaria de lógica de geração (agregações de desempenho por turma/disciplina/aluno),
  não só uma tela de cadastro.
- **`progresso_aluno`** — consolidação de desempenho por período (uma espécie de
  boletim). O histórico por avaliação já existe; isso seria uma camada de resumo.
- **Frequência diária** como sistema próprio, além das faltas por avaliação que já
  existem hoje.
- **Portal do aluno/responsável** — hoje só existe login para `ADMIN`/`COORDENADOR`/`PROFESSOR`;
  alunos não têm conta no sistema.
- **Notificações push**, **paginação** nas listagens e **testes automatizados** — sem
  mudança nesta revisão (já estavam listados como pendência de infraestrutura no
  documento de acompanhamento anterior).
