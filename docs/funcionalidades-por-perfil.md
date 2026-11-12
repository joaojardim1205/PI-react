# Funcionalidades por perfil — Easy Class

O Easy Class é uma plataforma **mobile** (Android/iOS pelo Expo Go) para tirar a burocracia
do trabalho do professor e dar à escola uma visão clara do desempenho dos alunos.

Legenda: ✅ já existia · 🆕 novo ou refeito na revisão 2.0 · 📋 planejado.

Há um **login único**: o servidor informa o perfil (`ADMIN`, `COORDENADOR` ou `PROFESSOR`)
e o app abre a área certa, cada uma com sua barra de abas inferior.

---

## Professor (`PROFESSOR`)

Abas: **Início · Agenda · Alunos · Mais**.

| Funcionalidade | Status |
|---|---|
| Início com o que pede atenção hoje: chamada de cada turma, correções pendentes, próximas avaliações | 🆕 — antes o início listava "instituições", um passo a mais sem sentido (o professor só tem uma escola) |
| **Chamada diária**: todos começam presentes, um toque marca falta, segurar justifica; navega entre dias; mostra o histórico de presença de cada aluno | 🆕 |
| **Diário de classe**: registrar o conteúdo de cada aula com data, observações e link de material | 🆕 — evolução dos "conteúdos", que não tinham data |
| **Agenda de avaliações**: próximas e realizadas, por mês, com filtro por trimestre e turma | 🆕 |
| Criar e editar avaliação com **data, trimestre e peso** escolhidos | 🆕 — antes a data era sempre "hoje", o trimestre sempre o 1º e o peso sempre 1 |
| Cadastrar, editar, reordenar e excluir questões | ✅ (refeito: cadastro em sequência sem fechar a folha) |
| Lançar nota/menção marcando certo/errado por questão (a nota é calculada) | ✅ |
| **Correção rápida**: botão "Corrigir próximo pendente" e avanço automático para o próximo aluno sem nota ao salvar; setas para navegar entre alunos | 🆕 |
| **Menção sugerida pela faixa de nota da escala da escola** | 🆕 — antes usava limites fixos no código, ignorando a escala configurada |
| Observação humanizada sugerida (e editável) | ✅ |
| **Boletim por trimestre**: média ponderada pelo peso, notas lançadas, frequência e situação de cada aluno; ordena por menor média/frequência | 🆕 |
| Perfil do aluno: médias por trimestre, frequência, histórico de notas, **ligar/WhatsApp/e-mail para o responsável** | 🆕 (contato e médias); ✅ histórico |
| **Grupos de trabalho** por turma: criar, renomear, escolher integrantes (avisa quem já está em outro grupo) e excluir | 🆕 |
| Feedbacks e ocorrências (geral/elogio/atenção) | ✅ |
| Lista de alunos com busca, filtro por turma, média e frequência | ✅ (refeita) |
| Colegas da escola com as turmas de cada um (toque para enviar e-mail) | ✅ |
| Tipos de avaliação e escala de menções | ✅ |
| **Exportar** boletim, notas, chamada, agenda, diário e alunos | 🆕 — ver "Exportação" |
| Criar turma rapidamente | ✅ |

## Coordenação (`COORDENADOR`)

Abas: **Painel · Turmas · Alunos · Professores · Mais**.

| Funcionalidade | Status |
|---|---|
| Painel com **alertas acionáveis**: turmas sem professor, alunos sem turma, frequência abaixo de 75%, alunos abaixo da média | 🆕 |
| Desempenho de cada turma (média e frequência) com acesso ao boletim | 🆕 |
| Cadastro de professores, com **redefinição de senha** (fluxo de "esqueci minha senha") | ✅ / 🆕 |
| Cadastro de alunos com **responsável e telefone** | ✅ / 🆕 |
| Grade de turmas (série, período, ano letivo, disciplina, professor); desativar sem perder histórico | ✅ |
| Disciplinas, tipos de avaliação e escala de menções | ✅ |
| Exportar dados de toda a escola | 🆕 |

## Administração (`ADMIN`)

Abas: **Painel · Escolas · Coordenação · Mais**.

| Funcionalidade | Status |
|---|---|
| Painel da rede **comparando escolas** (turmas, alunos, professores, média, frequência) e alerta de escola sem coordenação | 🆕 |
| Cadastro de escolas e de coordenadores | ✅ |
| Ferramentas da coordenação em qualquer escola, **escolhendo a escola nos cadastros** | 🆕 — antes o admin sempre gravava na própria escola, sem poder escolher |

## Para todos

| Funcionalidade | Status |
|---|---|
| **Trocar a própria senha** | 🆕 |
| Preferências do aparelho (observação automática, avançar após salvar, confirmar saída) | ✅ / 🆕 — o botão "notificações", que não fazia nada, foi removido |
| **Configurar o endereço do servidor na tela de login**; o app também o descobre sozinho no Expo Go | 🆕 — antes o app só funcionava em emulador (`localhost`/`10.0.2.2`) |

### Exportação

Qualquer combinação de **boletim, notas, chamada, avaliações, diário, alunos, turmas e
professores**, de todas as turmas ou de uma só, em:

- **PDF**: para imprimir ou enviar (também dá para imprimir direto);
- **Planilha (CSV)**: abre com acentos no Excel, Google Planilhas e Numbers;
- **JSON**: backup ou importação em outros sistemas.

O arquivo sai pela folha de compartilhamento do celular (WhatsApp, e-mail, Google Drive,
"Salvar em Arquivos"...). Telas como boletim, chamada, notas, agenda e turma têm um atalho
de exportação no cabeçalho.

### Segurança (revisão 2.0)

Antes, qualquer usuário logado conseguia ler ou alterar avaliações, questões, notas,
conteúdos e feedbacks de **outra escola**, porque essas tabelas não têm `instituicao_id`.
Agora o CRUD genérico e os controladores escopam tudo pela escola do usuário.

---

### Revisão final (entrega para testes)

- 🆕 **Grupos de trabalho** concluídos (rota `PUT /api/grupos/:id/alunos` + aba "Grupos" na turma).
- 🆕 Segurança: o coordenador só altera/desativa **professores** (antes conseguia trocar a senha do
  admin); ninguém desativa a própria conta; turma, aluno, avaliação, diário e feedback só aceitam
  professor, disciplina, tipo de avaliação e turma **da mesma escola**.
- 🆕 Recadastrar um aluno (mesma matrícula) ou usuário (mesmo e-mail) que foi removido **reativa** o
  cadastro, em vez de dar "registro duplicado" para algo invisível.
- 🆕 Valores inválidos agora retornam erro 400 com mensagem, em vez de erro interno.

## Próximos passos

- 📋 **Portal do aluno/responsável**: hoje só há login para a equipe da escola.
- 📋 **Notificações push** (lembrete de chamada e de correção).
- 📋 **Modo offline**: lançar chamada/notas sem rede e sincronizar depois.
- 📋 Reativar pelo app uma turma desativada (hoje só pela API: `PUT /api/turmas/:id` com `ativa: 1`).
