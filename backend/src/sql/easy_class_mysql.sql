CREATE DATABASE IF NOT EXISTS easy_class
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE easy_class;

SET FOREIGN_KEY_CHECKS = 0;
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

-- =====================================================
-- DADOS MINIMOS DO SISTEMA (SEM DADOS FICTICIOS)
-- =====================================================
-- Apenas o que e necessario para o app funcionar:
--   * 1 instituicao padrao
--   * Escala de mencoes qualitativas (BNCC)
--   * Tipos base de avaliacao
--   * Os DOIS unicos logins do sistema:
--       - admin@easyclass.com     (senha: 123456)  -> role ADMIN
--       - professor@easyclass.com (senha: 123456)  -> role PROFESSOR
--
-- As senhas ficam como placeholder aqui e sao substituidas por hashes
-- bcrypt reais pelo script `npm run db:setup` (util/configurarBanco.js).
-- =====================================================
INSERT INTO instituicoes (nome, endereco, email, cor)
VALUES ('Easy Class Escola Modelo', 'Novo Hamburgo', 'contato@easyclass.com', '#2B4A49');

INSERT INTO users (instituicao_id, nome, email, senha_hash, role, disciplina)
VALUES
(1, 'Administrador Geral', 'admin@easyclass.com', 'HASH_DA_SENHA_AQUI', 'ADMIN', NULL),
(1, 'Professor Exemplo', 'professor@easyclass.com', 'HASH_DA_SENHA_AQUI', 'PROFESSOR', 'Português');

INSERT INTO mencoes (instituicao_id, codigo, nome, cor, nota_min, nota_max)
VALUES
(1, 'ND', 'Não Desenvolvido', '#E5675A', 0.00, 3.90),
(1, 'ED', 'Em Desenvolvimento', '#F0954A', 4.00, 5.90),
(1, 'D',  'Desenvolvido', '#4D9ED5', 6.00, 8.40),
(1, 'PD', 'Plenamente Desenvolvido', '#6BC96B', 8.50, 10.00);

INSERT INTO tipos_avaliacao (instituicao_id, nome, icone, cor, modo, descricao, removivel)
VALUES
(1, 'Prova', 'document-text-outline', '#4D9ED5', 'quantitativo', 'Avaliação escrita com questões.', 0),
(1, 'Trabalho', 'book-outline', '#6BC96B', 'misto', 'Atividade prática ou pesquisa.', 0),
(1, 'Redação', 'create-outline', '#F0954A', 'misto', 'Produção textual avaliada.', 0),
(1, 'Seminário', 'easel-outline', '#9B8CE8', 'qualitativo', 'Apresentação oral em grupo.', 1);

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
