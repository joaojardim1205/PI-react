CREATE DATABASE IF NOT EXISTS easy_class
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE easy_class;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS conteudos;
DROP TABLE IF EXISTS relatorios;
DROP TABLE IF EXISTS progresso_aluno;
DROP TABLE IF EXISTS feedbacks;
DROP TABLE IF EXISTS desempenho_questao;
DROP TABLE IF EXISTS desempenho_avaliacao;
DROP TABLE IF EXISTS questoes;
DROP TABLE IF EXISTS avaliacoes;
DROP TABLE IF EXISTS aluno_grupo;
DROP TABLE IF EXISTS grupos;
DROP TABLE IF EXISTS alunos;
DROP TABLE IF EXISTS turmas;
DROP TABLE IF EXISTS disciplinas;
DROP TABLE IF EXISTS mencoes;
DROP TABLE IF EXISTS tipos_avaliacao;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS instituicoes;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE instituicoes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    cnpj VARCHAR(18) NULL,
    endereco VARCHAR(255) NULL,
    telefone VARCHAR(20) NULL,
    email VARCHAR(120) NULL,
    cor VARCHAR(9) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_instituicoes_cnpj (cnpj)
) ENGINE=InnoDB;

-- role define a area do sistema: ADMIN/COORDENADOR (area administrativa) e PROFESSOR
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    instituicao_id BIGINT UNSIGNED NOT NULL,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'COORDENADOR', 'PROFESSOR') NOT NULL,
    disciplina VARCHAR(100) NULL,
    foto_url VARCHAR(255) NULL,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    ultimo_login TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_instituicao
        FOREIGN KEY (instituicao_id) REFERENCES instituicoes(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_instituicao (instituicao_id),
    KEY idx_users_role (role)
) ENGINE=InnoDB;

-- tipos de avaliacao personalizaveis por instituicao (prova, trabalho, seminario, etc.)
CREATE TABLE tipos_avaliacao (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    instituicao_id BIGINT UNSIGNED NOT NULL,
    nome VARCHAR(80) NOT NULL,
    icone VARCHAR(60) NOT NULL DEFAULT 'document-text-outline',
    cor VARCHAR(9) NOT NULL DEFAULT '#4D9ED5',
    modo ENUM('quantitativo', 'qualitativo', 'misto') NOT NULL DEFAULT 'quantitativo',
    descricao VARCHAR(255) NULL,
    removivel TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tipos_avaliacao_instituicao
        FOREIGN KEY (instituicao_id) REFERENCES instituicoes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    KEY idx_tipos_instituicao (instituicao_id)
) ENGINE=InnoDB;

-- escala de mencoes qualitativas personalizaveis (ND/ED/D/PD por padrao)
CREATE TABLE mencoes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    instituicao_id BIGINT UNSIGNED NOT NULL,
    codigo VARCHAR(10) NOT NULL,
    nome VARCHAR(80) NOT NULL,
    cor VARCHAR(9) NOT NULL DEFAULT '#9B8CE8',
    nota_min DECIMAL(4,2) NOT NULL DEFAULT 0.00,
    nota_max DECIMAL(4,2) NOT NULL DEFAULT 10.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_mencoes_instituicao
        FOREIGN KEY (instituicao_id) REFERENCES instituicoes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uq_mencao_codigo_instituicao (instituicao_id, codigo)
) ENGINE=InnoDB;

CREATE TABLE disciplinas (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    instituicao_id BIGINT UNSIGNED NOT NULL,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_disciplinas_instituicao
        FOREIGN KEY (instituicao_id) REFERENCES instituicoes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uq_disciplina_nome_instituicao (instituicao_id, nome)
) ENGINE=InnoDB;

CREATE TABLE turmas (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    instituicao_id BIGINT UNSIGNED NOT NULL,
    disciplina_id BIGINT UNSIGNED NULL,
    professor_id BIGINT UNSIGNED NULL,
    nome VARCHAR(100) NOT NULL,
    serie VARCHAR(60) NULL,
    ano_letivo YEAR NULL,
    periodo VARCHAR(30) NULL,
    descricao VARCHAR(255) NULL,
    ativa TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_turmas_instituicao
        FOREIGN KEY (instituicao_id) REFERENCES instituicoes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_turmas_disciplina
        FOREIGN KEY (disciplina_id) REFERENCES disciplinas(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_turmas_professor
        FOREIGN KEY (professor_id) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    KEY idx_turmas_instituicao (instituicao_id),
    KEY idx_turmas_professor (professor_id),
    KEY idx_turmas_disciplina (disciplina_id)
) ENGINE=InnoDB;

CREATE TABLE alunos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    instituicao_id BIGINT UNSIGNED NOT NULL,
    turma_id BIGINT UNSIGNED NULL,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(120) NULL,
    matricula VARCHAR(50) NOT NULL,
    data_nascimento DATE NULL,
    responsavel_nome VARCHAR(120) NULL,
    responsavel_contato VARCHAR(120) NULL,
    observacoes TEXT NULL,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_alunos_instituicao
        FOREIGN KEY (instituicao_id) REFERENCES instituicoes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_alunos_turma
        FOREIGN KEY (turma_id) REFERENCES turmas(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    UNIQUE KEY uq_aluno_matricula_instituicao (instituicao_id, matricula),
    KEY idx_alunos_turma (turma_id),
    KEY idx_alunos_nome (nome)
) ENGINE=InnoDB;

CREATE TABLE grupos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    turma_id BIGINT UNSIGNED NOT NULL,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_grupos_turma
        FOREIGN KEY (turma_id) REFERENCES turmas(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uq_grupo_nome_turma (turma_id, nome)
) ENGINE=InnoDB;

CREATE TABLE aluno_grupo (
    aluno_id BIGINT UNSIGNED NOT NULL,
    grupo_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (aluno_id, grupo_id),
    CONSTRAINT fk_aluno_grupo_aluno
        FOREIGN KEY (aluno_id) REFERENCES alunos(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_aluno_grupo_grupo
        FOREIGN KEY (grupo_id) REFERENCES grupos(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- tipo_id referencia tipos_avaliacao; modo pode sobrescrever o modo do tipo
CREATE TABLE avaliacoes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    turma_id BIGINT UNSIGNED NOT NULL,
    professor_id BIGINT UNSIGNED NULL,
    disciplina_id BIGINT UNSIGNED NULL,
    tipo_id BIGINT UNSIGNED NULL,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT NULL,
    modo ENUM('quantitativo', 'qualitativo', 'misto') NOT NULL DEFAULT 'quantitativo',
    data_aplicacao DATE NULL,
    trimestre TINYINT NOT NULL DEFAULT 1,
    peso DECIMAL(5,2) NOT NULL DEFAULT 1.00,
    publicada TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_avaliacoes_turma
        FOREIGN KEY (turma_id) REFERENCES turmas(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_avaliacoes_professor
        FOREIGN KEY (professor_id) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_avaliacoes_disciplina
        FOREIGN KEY (disciplina_id) REFERENCES disciplinas(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_avaliacoes_tipo
        FOREIGN KEY (tipo_id) REFERENCES tipos_avaliacao(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    KEY idx_avaliacoes_turma (turma_id),
    KEY idx_avaliacoes_professor (professor_id),
    KEY idx_avaliacoes_data (data_aplicacao)
) ENGINE=InnoDB;

CREATE TABLE questoes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    avaliacao_id BIGINT UNSIGNED NOT NULL,
    enunciado TEXT NOT NULL,
    competencia VARCHAR(150) NULL,
    peso DECIMAL(5,2) NOT NULL DEFAULT 1.00,
    ordem INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_questoes_avaliacao
        FOREIGN KEY (avaliacao_id) REFERENCES avaliacoes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    KEY idx_questoes_avaliacao (avaliacao_id)
) ENGINE=InnoDB;

-- resultado do aluno numa avaliacao: nota numerica (quantitativo) e/ou mencao (qualitativo)
CREATE TABLE desempenho_avaliacao (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    avaliacao_id BIGINT UNSIGNED NOT NULL,
    aluno_id BIGINT UNSIGNED NOT NULL,
    percentual_acerto DECIMAL(5,2) NULL,
    nota_numerica DECIMAL(5,2) NULL,
    mencao VARCHAR(10) NULL,
    faltas INT NOT NULL DEFAULT 0,
    status ENUM('PENDENTE', 'EM_ANALISE', 'CONCLUIDO') NOT NULL DEFAULT 'PENDENTE',
    observacao_geral TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_desempenho_avaliacao_avaliacao
        FOREIGN KEY (avaliacao_id) REFERENCES avaliacoes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_desempenho_avaliacao_aluno
        FOREIGN KEY (aluno_id) REFERENCES alunos(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uq_desempenho_avaliacao_aluno (avaliacao_id, aluno_id),
    KEY idx_desempenho_aluno (aluno_id)
) ENGINE=InnoDB;

CREATE TABLE desempenho_questao (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    desempenho_avaliacao_id BIGINT UNSIGNED NOT NULL,
    questao_id BIGINT UNSIGNED NOT NULL,
    acertou TINYINT(1) NOT NULL DEFAULT 0,
    pontuacao DECIMAL(5,2) NULL,
    comentario TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_desempenho_questao_desempenho
        FOREIGN KEY (desempenho_avaliacao_id) REFERENCES desempenho_avaliacao(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_desempenho_questao_questao
        FOREIGN KEY (questao_id) REFERENCES questoes(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uq_desempenho_questao (desempenho_avaliacao_id, questao_id),
    KEY idx_desempenho_questao_questao (questao_id)
) ENGINE=InnoDB;

CREATE TABLE feedbacks (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    aluno_id BIGINT UNSIGNED NOT NULL,
    avaliacao_id BIGINT UNSIGNED NULL,
    professor_id BIGINT UNSIGNED NULL,
    texto TEXT NOT NULL,
    auto_gerado TINYINT(1) NOT NULL DEFAULT 0,
    categoria VARCHAR(50) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_feedbacks_aluno
        FOREIGN KEY (aluno_id) REFERENCES alunos(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_feedbacks_avaliacao
        FOREIGN KEY (avaliacao_id) REFERENCES avaliacoes(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_feedbacks_professor
        FOREIGN KEY (professor_id) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    KEY idx_feedbacks_aluno (aluno_id),
    KEY idx_feedbacks_avaliacao (avaliacao_id)
) ENGINE=InnoDB;

CREATE TABLE progresso_aluno (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    aluno_id BIGINT UNSIGNED NOT NULL,
    periodo VARCHAR(30) NOT NULL,
    desempenho_medio DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    total_avaliacoes INT NOT NULL DEFAULT 0,
    observacoes TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_progresso_aluno_aluno
        FOREIGN KEY (aluno_id) REFERENCES alunos(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uq_progresso_aluno_periodo (aluno_id, periodo)
) ENGINE=InnoDB;

CREATE TABLE relatorios (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    instituicao_id BIGINT UNSIGNED NULL,
    turma_id BIGINT UNSIGNED NULL,
    aluno_id BIGINT UNSIGNED NULL,
    professor_id BIGINT UNSIGNED NULL,
    tipo ENUM('ALUNO', 'TURMA', 'DISCIPLINA', 'GERAL') NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    conteudo LONGTEXT NULL,
    periodo_referencia VARCHAR(30) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_relatorios_instituicao
        FOREIGN KEY (instituicao_id) REFERENCES instituicoes(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_relatorios_turma
        FOREIGN KEY (turma_id) REFERENCES turmas(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_relatorios_aluno
        FOREIGN KEY (aluno_id) REFERENCES alunos(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_relatorios_professor
        FOREIGN KEY (professor_id) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    KEY idx_relatorios_tipo (tipo)
) ENGINE=InnoDB;

-- conteudo (material/aviso) que o professor publica para os alunos de uma turma
CREATE TABLE conteudos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    turma_id BIGINT UNSIGNED NOT NULL,
    professor_id BIGINT UNSIGNED NULL,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT NULL,
    link VARCHAR(500) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_conteudos_turma
        FOREIGN KEY (turma_id) REFERENCES turmas(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_conteudos_professor
        FOREIGN KEY (professor_id) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    KEY idx_conteudos_turma (turma_id)
) ENGINE=InnoDB;

-- =====================================================
-- DADOS DE EXEMPLO
-- =====================================================
-- Duas instituicoes, cada uma com sua propria coordenacao, professores,
-- turmas, alunos, avaliacoes e conteudos -- para deixar visivel a
-- diferenca de alcance entre ADMIN (enxerga as duas) e COORDENADOR
-- (so enxerga a propria instituicao).
--
-- Todos os logins usam a senha "123456". As senhas ficam como placeholder
-- aqui e sao substituidas por hashes bcrypt reais pelo script
-- `npm run db:setup` (util/configurarBanco.js).
--
-- Logins de exemplo:
--   admin@easyclass.com               -> ADMIN (enxerga as duas instituicoes)
--   coordenacao@easyclass.com         -> COORDENADOR (Easy Class Escola Modelo)
--   professor@easyclass.com           -> PROFESSOR (Easy Class Escola Modelo, Português)
--   rafael.souza@easyclass.com        -> PROFESSOR (Easy Class Escola Modelo, Matemática)
--   camila.nogueira@easyclass.com     -> PROFESSOR (Easy Class Escola Modelo, Ciências)
--   bruno.carvalho@easyclass.com      -> PROFESSOR (Easy Class Escola Modelo, História)
--   coordenacao@valeverde.easyclass.com -> COORDENADOR (Colégio Vale Verde)
--   juliana.alves@valeverde.easyclass.com -> PROFESSOR (Colégio Vale Verde, Matemática)
--   thiago.martins@valeverde.easyclass.com -> PROFESSOR (Colégio Vale Verde, Geografia)
--   patricia.gomes@valeverde.easyclass.com -> PROFESSOR (Colégio Vale Verde, Inglês)
-- =====================================================

-- ── Instituicoes (id 1, 2) ─────────────────────────────────────────────
INSERT INTO instituicoes (nome, endereco, email, cor)
VALUES
('Easy Class Escola Modelo', 'Novo Hamburgo, RS', 'contato@easyclass.com', '#2B4A49'),
('Colégio Vale Verde', 'São Leopoldo, RS', 'contato@valeverde.easyclass.com', '#4D9ED5');

-- ── Usuarios (id 1-10) ──────────────────────────────────────────────────
INSERT INTO users (instituicao_id, nome, email, senha_hash, role, disciplina)
VALUES
(1, 'Administrador Geral', 'admin@easyclass.com', 'HASH_DA_SENHA_AQUI', 'ADMIN', NULL),
(1, 'Fernanda Ribeiro', 'coordenacao@easyclass.com', 'HASH_DA_SENHA_AQUI', 'COORDENADOR', NULL),
(1, 'Mariana Duarte', 'professor@easyclass.com', 'HASH_DA_SENHA_AQUI', 'PROFESSOR', 'Português'),
(1, 'Rafael Souza', 'rafael.souza@easyclass.com', 'HASH_DA_SENHA_AQUI', 'PROFESSOR', 'Matemática'),
(1, 'Camila Nogueira', 'camila.nogueira@easyclass.com', 'HASH_DA_SENHA_AQUI', 'PROFESSOR', 'Ciências'),
(1, 'Bruno Carvalho', 'bruno.carvalho@easyclass.com', 'HASH_DA_SENHA_AQUI', 'PROFESSOR', 'História'),
(2, 'Eduardo Lima', 'coordenacao@valeverde.easyclass.com', 'HASH_DA_SENHA_AQUI', 'COORDENADOR', NULL),
(2, 'Juliana Alves', 'juliana.alves@valeverde.easyclass.com', 'HASH_DA_SENHA_AQUI', 'PROFESSOR', 'Matemática'),
(2, 'Thiago Martins', 'thiago.martins@valeverde.easyclass.com', 'HASH_DA_SENHA_AQUI', 'PROFESSOR', 'Geografia'),
(2, 'Patrícia Gomes', 'patricia.gomes@valeverde.easyclass.com', 'HASH_DA_SENHA_AQUI', 'PROFESSOR', 'Inglês');

-- ── Mencoes qualitativas (id 1-4 inst. 1, 5-8 inst. 2) ──────────────────
INSERT INTO mencoes (instituicao_id, codigo, nome, cor, nota_min, nota_max)
VALUES
(1, 'ND', 'Não Desenvolvido', '#E5675A', 0.00, 3.90),
(1, 'ED', 'Em Desenvolvimento', '#F0954A', 4.00, 5.90),
(1, 'D',  'Desenvolvido', '#4D9ED5', 6.00, 8.40),
(1, 'PD', 'Plenamente Desenvolvido', '#6BC96B', 8.50, 10.00),
(2, 'ND', 'Não Desenvolvido', '#E5675A', 0.00, 3.90),
(2, 'ED', 'Em Desenvolvimento', '#F0954A', 4.00, 5.90),
(2, 'D',  'Desenvolvido', '#4D9ED5', 6.00, 8.40),
(2, 'PD', 'Plenamente Desenvolvido', '#6BC96B', 8.50, 10.00);

-- ── Tipos de avaliacao (id 1-4 inst. 1, 5-8 inst. 2) ────────────────────
INSERT INTO tipos_avaliacao (instituicao_id, nome, icone, cor, modo, descricao, removivel)
VALUES
(1, 'Prova', 'document-text-outline', '#4D9ED5', 'quantitativo', 'Avaliação escrita com questões.', 0),
(1, 'Trabalho', 'book-outline', '#6BC96B', 'misto', 'Atividade prática ou pesquisa.', 0),
(1, 'Redação', 'create-outline', '#F0954A', 'misto', 'Produção textual avaliada.', 0),
(1, 'Seminário', 'easel-outline', '#9B8CE8', 'qualitativo', 'Apresentação oral em grupo.', 1),
(2, 'Prova', 'document-text-outline', '#4D9ED5', 'quantitativo', 'Avaliação escrita com questões.', 0),
(2, 'Trabalho', 'book-outline', '#6BC96B', 'misto', 'Atividade prática ou pesquisa.', 0),
(2, 'Redação', 'create-outline', '#F0954A', 'misto', 'Produção textual avaliada.', 0),
(2, 'Seminário', 'easel-outline', '#9B8CE8', 'qualitativo', 'Apresentação oral em grupo.', 1);

-- ── Disciplinas (id 1-6 inst. 1, 7-11 inst. 2) ──────────────────────────
INSERT INTO disciplinas (instituicao_id, nome)
VALUES
(1, 'Português'), (1, 'Matemática'), (1, 'Ciências'), (1, 'História'), (1, 'Geografia'), (1, 'Inglês'),
(2, 'Matemática'), (2, 'Geografia'), (2, 'Inglês'), (2, 'Português'), (2, 'Ciências');

-- ── Turmas (id 1-5) ──────────────────────────────────────────────────────
INSERT INTO turmas (instituicao_id, disciplina_id, professor_id, nome, serie, ano_letivo, periodo, descricao)
VALUES
(1, 1, 3, '9º Ano A', '9º Ano', 2026, 'Manhã', 'Turma de Português do 9º ano.'),
(1, 2, 4, '8º Ano B', '8º Ano', 2026, 'Manhã', 'Turma de Matemática do 8º ano.'),
(1, 3, 5, '1º Ano EM', '1º Ano Ensino Médio', 2026, 'Tarde', 'Turma de Ciências do 1º ano do Ensino Médio.'),
(2, 7, 8, '7º Ano A', '7º Ano', 2026, 'Manhã', 'Turma de Matemática do 7º ano.'),
(2, 8, 9, '2º Ano EM', '2º Ano Ensino Médio', 2026, 'Tarde', 'Turma de Geografia do 2º ano do Ensino Médio.');

-- ── Alunos (id 1-20) ─────────────────────────────────────────────────────
INSERT INTO alunos (instituicao_id, turma_id, nome, email, matricula, data_nascimento, responsavel_nome, responsavel_contato)
VALUES
(1, 1, 'Ana Beatriz Ferreira', 'ana.ferreira@aluno.easyclass.com', '2026001', '2011-03-12', 'Sandra Ferreira', '(51) 99811-2233'),
(1, 1, 'João Pedro Almeida', 'joao.almeida@aluno.easyclass.com', '2026002', '2011-07-08', 'Marcos Almeida', '(51) 99822-3344'),
(1, 1, 'Larissa Costa Silva', 'larissa.silva@aluno.easyclass.com', '2026003', '2011-01-25', 'Patrícia Costa', '(51) 99833-4455'),
(1, 1, 'Gabriel Henrique Rocha', 'gabriel.rocha@aluno.easyclass.com', '2026004', '2010-11-30', 'Cristiane Rocha', '(51) 99844-5566'),
(1, 1, 'Isabela Martins Souza', 'isabela.souza@aluno.easyclass.com', '2026005', '2011-05-18', 'Roberto Souza', '(51) 99855-6677'),
(1, 2, 'Lucas Gabriel Oliveira', 'lucas.oliveira@aluno.easyclass.com', '2026006', '2012-02-14', 'Vanessa Oliveira', '(51) 99866-7788'),
(1, 2, 'Maria Eduarda Santos', 'maria.santos@aluno.easyclass.com', '2026007', '2012-09-03', 'Fábio Santos', '(51) 99877-8899'),
(1, 2, 'Pedro Henrique Barbosa', 'pedro.barbosa@aluno.easyclass.com', '2026008', '2012-06-21', 'Juliana Barbosa', '(51) 99888-9900'),
(1, 2, 'Sofia Cardoso Lima', 'sofia.lima@aluno.easyclass.com', '2026009', '2012-04-09', 'André Lima', '(51) 99899-0011'),
(1, 2, 'Matheus Vinícius Pereira', 'matheus.pereira@aluno.easyclass.com', '2026010', '2012-12-01', 'Renata Pereira', '(51) 99900-1122'),
(1, 3, 'Beatriz Fernandes Rocha', 'beatriz.rocha@aluno.easyclass.com', '2026011', '2010-08-17', 'Luciana Fernandes', '(51) 99911-2233'),
(1, 3, 'Enzo Gabriel Teixeira', 'enzo.teixeira@aluno.easyclass.com', '2026012', '2010-10-05', 'Marcelo Teixeira', '(51) 99922-3344'),
(1, 3, 'Yasmin Aparecida Duarte', 'yasmin.duarte@aluno.easyclass.com', '2026013', '2010-03-27', 'Cláudia Duarte', '(51) 99933-4455'),
(2, 4, 'Davi Lucca Ramos', 'davi.ramos@aluno.valeverde.easyclass.com', '2027001', '2013-01-19', 'Simone Ramos', '(51) 98811-1122'),
(2, 4, 'Alice Vitória Nunes', 'alice.nunes@aluno.valeverde.easyclass.com', '2027002', '2013-05-22', 'Rodrigo Nunes', '(51) 98822-2233'),
(2, 4, 'Miguel Arthur Correia', 'miguel.correia@aluno.valeverde.easyclass.com', '2027003', '2013-08-11', 'Tatiane Correia', '(51) 98833-3344'),
(2, 4, 'Laura Beatriz Moreira', 'laura.moreira@aluno.valeverde.easyclass.com', '2027004', '2013-02-28', 'Diego Moreira', '(51) 98844-4455'),
(2, 5, 'Heitor Gabriel Cardoso', 'heitor.cardoso@aluno.valeverde.easyclass.com', '2027005', '2009-11-06', 'Priscila Cardoso', '(51) 98855-5566'),
(2, 5, 'Manuela Cristina Pinto', 'manuela.pinto@aluno.valeverde.easyclass.com', '2027006', '2009-07-14', 'Alexandre Pinto', '(51) 98866-6677'),
(2, 5, 'Bernardo Luiz Azevedo', 'bernardo.azevedo@aluno.valeverde.easyclass.com', '2027007', '2009-04-02', 'Camila Azevedo', '(51) 98877-7788');

-- ── Avaliacoes (id 1-6) ──────────────────────────────────────────────────
INSERT INTO avaliacoes (turma_id, professor_id, disciplina_id, tipo_id, titulo, descricao, modo, data_aplicacao, trimestre, peso, publicada)
VALUES
(1, 3, 1, 1, 'Prova — Interpretação de Texto', 'Avaliação escrita sobre interpretação e compreensão textual.', 'quantitativo', '2026-08-10', 3, 1.00, 1),
(1, 3, 1, 2, 'Trabalho — Análise Literária: Dom Casmurro', 'Trabalho em grupo sobre a obra de Machado de Assis.', 'misto', '2026-07-22', 3, 1.00, 1),
(2, 4, 2, 5, 'Prova — Equações do 2º Grau', 'Avaliação escrita sobre resolução de equações quadráticas.', 'quantitativo', '2026-08-05', 3, 1.00, 1),
(3, 5, 3, 4, 'Seminário — Ecossistemas Brasileiros', 'Apresentação oral em grupo sobre biomas do Brasil.', 'qualitativo', '2026-08-14', 3, 1.00, 1),
(4, 8, 7, 5, 'Prova — Frações e Números Decimais', 'Avaliação escrita sobre frações e conversão decimal.', 'quantitativo', '2026-08-07', 3, 1.00, 1),
(5, 9, 8, 6, 'Trabalho — Geopolítica Mundial', 'Trabalho sobre blocos econômicos e relações internacionais.', 'misto', '2026-07-30', 3, 1.00, 0);

-- ── Questões (id 1-9) ────────────────────────────────────────────────────
INSERT INTO questoes (avaliacao_id, enunciado, competencia, peso, ordem)
VALUES
(1, 'Qual a ideia central do texto apresentado?', 'Compreensão leitora', 1.00, 1),
(1, 'Identifique o tipo de linguagem predominante no texto.', 'Análise linguística', 1.00, 2),
(1, 'Explique a intenção comunicativa do autor.', 'Interpretação', 1.00, 3),
(3, 'Resolva a equação x² - 5x + 6 = 0.', 'Equações do 2º grau', 1.00, 1),
(3, 'Determine as raízes de 2x² - 8 = 0.', 'Equações do 2º grau', 1.00, 2),
(3, 'Calcule o discriminante de x² + 4x + 4 = 0.', 'Discriminante', 1.00, 3),
(5, 'Simplifique a fração 12/18.', 'Frações', 1.00, 1),
(5, 'Some as frações 1/4 + 2/3.', 'Operações com frações', 1.00, 2),
(5, 'Converta 0,75 em fração.', 'Números decimais', 1.00, 3);

-- ── Desempenho por avaliação (id 1-14) ───────────────────────────────────
INSERT INTO desempenho_avaliacao (avaliacao_id, aluno_id, percentual_acerto, nota_numerica, mencao, faltas, status, observacao_geral)
VALUES
(1, 1, 90.00, 9.00, NULL, 0, 'CONCLUIDO', 'Ótima interpretação, poucos deslizes.'),
(1, 2, 66.67, 6.70, NULL, 0, 'CONCLUIDO', 'Precisa revisar análise linguística.'),
(1, 3, 100.00, 10.00, NULL, 0, 'CONCLUIDO', 'Excelente domínio do conteúdo.'),
(1, 4, 33.33, 3.30, NULL, 1, 'CONCLUIDO', 'Faltou à aula de revisão, apresentou dificuldade.'),
(2, 1, NULL, NULL, 'PD', 0, 'CONCLUIDO', 'Trabalho completo e bem argumentado.'),
(2, 2, NULL, NULL, 'D', 0, 'CONCLUIDO', 'Bom trabalho, com pontos a aprofundar.'),
(2, 3, NULL, NULL, 'D', 0, 'CONCLUIDO', 'Boa participação no grupo.'),
(2, 4, NULL, NULL, 'ED', 1, 'CONCLUIDO', 'Entrega parcial, retomar pontos centrais.'),
(2, 5, NULL, NULL, 'PD', 0, 'CONCLUIDO', 'Análise literária consistente.'),
(3, 6, 80.00, 8.00, NULL, 0, 'CONCLUIDO', 'Boa resolução das equações.'),
(3, 7, 55.00, 5.50, NULL, 0, 'CONCLUIDO', 'Errou o cálculo do discriminante.'),
(3, 8, 100.00, 10.00, NULL, 0, 'CONCLUIDO', 'Prova impecável.'),
(3, 9, 40.00, 4.00, NULL, 2, 'CONCLUIDO', 'Muitas faltas prejudicaram o aprendizado.'),
(4, 11, NULL, NULL, 'D', 0, 'CONCLUIDO', 'Apresentação clara sobre a Mata Atlântica.'),
(4, 12, NULL, NULL, 'PD', 0, 'CONCLUIDO', 'Ótimo domínio do tema Cerrado.'),
(5, 14, 70.00, 7.00, NULL, 0, 'CONCLUIDO', 'Boa compreensão das operações com frações.'),
(5, 15, 90.00, 9.00, NULL, 0, 'CONCLUIDO', 'Muito bem, poucos erros de conversão.'),
(5, 16, 50.00, 5.00, NULL, 1, 'CONCLUIDO', 'Precisa reforçar simplificação de frações.');

-- ── Detalhe por questão (para a Prova de Interpretação, avaliação 1) ─────
INSERT INTO desempenho_questao (desempenho_avaliacao_id, questao_id, acertou, pontuacao)
VALUES
(1, 1, 1, 1.00), (1, 2, 1, 1.00), (1, 3, 0, 0.00),
(2, 1, 1, 1.00), (2, 2, 0, 0.00), (2, 3, 1, 1.00),
(3, 1, 1, 1.00), (3, 2, 1, 1.00), (3, 3, 1, 1.00),
(4, 1, 0, 0.00), (4, 2, 0, 0.00), (4, 3, 1, 1.00);

-- ── Conteúdos publicados pelos professores para as turmas ────────────────
INSERT INTO conteudos (turma_id, professor_id, titulo, descricao, link)
VALUES
(1, 3, 'Slides — Figuras de Linguagem', 'Apresentação usada em aula sobre metáforas, metonímias e comparações.', NULL),
(1, 3, 'Lista de Exercícios — Interpretação de Texto', 'Exercícios complementares para revisão antes da prova.', 'https://easyclass.exemplo.com/materiais/interpretacao-texto.pdf'),
(2, 4, 'Videoaula — Equações do 2º Grau', 'Aula gravada explicando a fórmula de Bhaskara passo a passo.', 'https://easyclass.exemplo.com/videos/equacoes-2-grau'),
(3, 5, 'Roteiro do Seminário — Ecossistemas', 'Orientações e critérios de avaliação para a apresentação em grupo.', NULL),
(4, 8, 'Lista de Frações', 'Exercícios de fixação sobre frações equivalentes e operações.', NULL),
(5, 9, 'Material de Apoio — Geopolítica Mundial', 'Textos e mapas de apoio para o trabalho sobre blocos econômicos.', 'https://easyclass.exemplo.com/materiais/geopolitica');

CREATE OR REPLACE VIEW vw_alunos_turma AS
SELECT
    a.id AS aluno_id,
    a.nome AS aluno_nome,
    a.matricula,
    t.id AS turma_id,
    t.nome AS turma_nome,
    d.nome AS disciplina,
    i.nome AS instituicao
FROM alunos a
LEFT JOIN turmas t ON t.id = a.turma_id
LEFT JOIN disciplinas d ON d.id = t.disciplina_id
LEFT JOIN instituicoes i ON i.id = a.instituicao_id
WHERE a.ativo = 1;

CREATE OR REPLACE VIEW vw_historico_desempenho AS
SELECT
    da.id AS desempenho_id,
    al.id AS aluno_id,
    al.nome AS aluno_nome,
    av.id AS avaliacao_id,
    av.titulo AS avaliacao,
    av.modo,
    av.data_aplicacao,
    da.percentual_acerto,
    da.nota_numerica,
    da.mencao,
    da.status
FROM desempenho_avaliacao da
INNER JOIN alunos al ON al.id = da.aluno_id
INNER JOIN avaliacoes av ON av.id = da.avaliacao_id;
