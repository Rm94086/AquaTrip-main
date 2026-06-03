CREATE DATABASE IF NOT EXISTS aquatrip
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE aquatrip;

-- ─── Usuários ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usuario (
  id_usuario    INT           NOT NULL AUTO_INCREMENT,
  nome          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL,
  senha         CHAR(60)      NOT NULL,
  tipo          TINYINT       NOT NULL DEFAULT 1,  
  ultimo_acesso TIMESTAMP     NULL DEFAULT NULL,
  criado_em     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
  CONSTRAINT uq_email   UNIQUE (email)
);

-- ─── Sessões (express-mysql-session) ─────────────────────────
CREATE TABLE IF NOT EXISTS sessions (
  session_id VARCHAR(128)   NOT NULL,
  expires    INT UNSIGNED   NOT NULL,
  data       MEDIUMTEXT,
  CONSTRAINT pk_sessions PRIMARY KEY (session_id)
);

-- ─── Perfis ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS perfil (
  id_perfil    INT           NOT NULL AUTO_INCREMENT,
  id_usuario   INT           NOT NULL,
  nome_usuario VARCHAR(100)  NOT NULL,
  bio          VARCHAR(500),
  foto_usuario VARCHAR(255),
  CONSTRAINT pk_perfil             PRIMARY KEY (id_perfil),
  CONSTRAINT uq_perfil_usuario     UNIQUE (id_usuario),
  CONSTRAINT fk_perfil_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario) ON DELETE CASCADE
);

-- ─── Categorias ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categoria (
  id_categoria INT           NOT NULL AUTO_INCREMENT,
  nome         VARCHAR(100)  NOT NULL,
  descricao    VARCHAR(500),
  slug         VARCHAR(100)  NOT NULL,
  ativo        TINYINT(1)    NOT NULL DEFAULT 1,
  CONSTRAINT pk_categoria PRIMARY KEY (id_categoria),
  CONSTRAINT uq_slug       UNIQUE (slug)
);

-- ─── Produtos ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS produto (
  id_produto      INT            NOT NULL AUTO_INCREMENT,
  id_categoria    INT            NOT NULL,
  nome            VARCHAR(100)   NOT NULL,
  descricao       TEXT,
  local_          VARCHAR(100)   NOT NULL,
  regiao          VARCHAR(100),
  preco           DECIMAL(10,2)  NOT NULL,
  duracao_dias    INT,
  dificuldade     ENUM('facil','medio','dificil'),
  capacidade_max  INT,
  foto_capa       VARCHAR(255),
  ativo           TINYINT(1)     NOT NULL DEFAULT 1,
  criado_em       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_produto          PRIMARY KEY (id_produto),
  CONSTRAINT fk_produto_categoria
    FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria)
);

-- ─── Imagens dos produtos ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS produto_imagem (
  id_imagem   INT          NOT NULL AUTO_INCREMENT,
  id_produto  INT          NOT NULL,
  url_imagem  VARCHAR(255) NOT NULL,
  alt_texto   VARCHAR(255),
  principal   TINYINT(1)   NOT NULL DEFAULT 0,
  ordem       INT          NOT NULL DEFAULT 0,
  CONSTRAINT pk_produto_imagem PRIMARY KEY (id_imagem),
  CONSTRAINT fk_imagem_produto
    FOREIGN KEY (id_produto) REFERENCES produto (id_produto) ON DELETE CASCADE
);

-- ─── Carrinho ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS carrinho (
  id_carrinho  INT       NOT NULL AUTO_INCREMENT,
  id_usuario   INT       NOT NULL,
  criado_em    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_carrinho        PRIMARY KEY (id_carrinho),
  CONSTRAINT uq_carrinho_user   UNIQUE (id_usuario),
  CONSTRAINT fk_carrinho_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario) ON DELETE CASCADE
);

-- ─── Itens do carrinho ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS carrinho_item (
  id_item      INT   NOT NULL AUTO_INCREMENT,
  id_carrinho  INT   NOT NULL,
  id_produto   INT   NOT NULL,
  quantidade   INT   NOT NULL DEFAULT 1,
  data_viagem  DATE  NOT NULL,
  criado_em    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_carrinho_item     PRIMARY KEY (id_item),
  CONSTRAINT uq_carrinho_produto  UNIQUE (id_carrinho, id_produto, data_viagem),
  CONSTRAINT fk_item_carrinho
    FOREIGN KEY (id_carrinho) REFERENCES carrinho (id_carrinho) ON DELETE CASCADE,
  CONSTRAINT fk_item_produto
    FOREIGN KEY (id_produto) REFERENCES produto (id_produto)
);

-- ─── Pedidos ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pedido (
  id_pedido     INT            NOT NULL AUTO_INCREMENT,
  id_usuario    INT            NOT NULL,
  total         DECIMAL(10,2)  NOT NULL,
  status_       ENUM('pendente','pago','cancelado','reembolsado') NOT NULL DEFAULT 'pendente',
  criado_em     TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_pedido        PRIMARY KEY (id_pedido),
  CONSTRAINT fk_pedido_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
);

-- ─── Itens do pedido ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pedido_item (
  id_pedido_item INT            NOT NULL AUTO_INCREMENT,
  id_pedido      INT            NOT NULL,
  id_produto     INT            NOT NULL,
  quantidade     INT            NOT NULL,
  preco_unitario DECIMAL(10,2)  NOT NULL,
  data_viagem    DATE           NOT NULL,
  CONSTRAINT pk_pedido_item       PRIMARY KEY (id_pedido_item),
  CONSTRAINT fk_pedido_item_pedido
    FOREIGN KEY (id_pedido) REFERENCES pedido (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_pedido_item_produto
    FOREIGN KEY (id_produto) REFERENCES produto (id_produto)
);

-- ─── Pagamentos ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pagamento (
  id_pagamento       INT            NOT NULL AUTO_INCREMENT,
  id_pedido          INT            NOT NULL,
  id_usuario         INT            NOT NULL,
  valor              DECIMAL(10,2)  NOT NULL,
  metodo             ENUM('mercado_pago','pix','cartao_credito','cartao_debito')
                       NOT NULL DEFAULT 'mercado_pago',
  status_pagamento   ENUM('pendente','aprovado','recusado','reembolsado')
                       NOT NULL DEFAULT 'pendente',
  referencia_externa VARCHAR(255),
  criado_em          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_pagamento         PRIMARY KEY (id_pagamento),
  CONSTRAINT fk_pagamento_pedido  FOREIGN KEY (id_pedido)   REFERENCES pedido   (id_pedido),
  CONSTRAINT fk_pagamento_usuario FOREIGN KEY (id_usuario)  REFERENCES usuario  (id_usuario)
);

-- ─── Avaliações ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS avaliacao (
  id_avaliacao INT           NOT NULL AUTO_INCREMENT,
  id_usuario   INT           NOT NULL,
  id_produto   INT           NOT NULL,
  nota         TINYINT       NOT NULL,
  titulo       VARCHAR(80),
  texto        VARCHAR(800),
  criado_em    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_avaliacao          PRIMARY KEY (id_avaliacao),
  CONSTRAINT uq_avaliacao          UNIQUE (id_usuario, id_produto),
  CONSTRAINT chk_nota              CHECK (nota BETWEEN 1 AND 5),
  CONSTRAINT fk_avaliacao_usuario  FOREIGN KEY (id_usuario)  REFERENCES usuario  (id_usuario),
  CONSTRAINT fk_avaliacao_produto  FOREIGN KEY (id_produto)  REFERENCES produto  (id_produto)
);

-- ─── Mídias de avaliações ────────────────────────────────────
CREATE TABLE IF NOT EXISTS avaliacao_midia (
  id_midia     INT          NOT NULL AUTO_INCREMENT,
  id_avaliacao INT          NOT NULL,
  url_midia    VARCHAR(255) NOT NULL,
  tipo         ENUM('foto','video') NOT NULL DEFAULT 'foto',
  CONSTRAINT pk_avaliacao_midia  PRIMARY KEY (id_midia),
  CONSTRAINT fk_midia_avaliacao
    FOREIGN KEY (id_avaliacao) REFERENCES avaliacao (id_avaliacao) ON DELETE CASCADE
);

-- ─── Comentários ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comentario (
  id_comentario INT           NOT NULL AUTO_INCREMENT,
  id_avaliacao  INT           NOT NULL,
  id_usuario    INT           NOT NULL,
  texto         VARCHAR(1000) NOT NULL,
  criado_em     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_comentario           PRIMARY KEY (id_comentario),
  CONSTRAINT fk_comentario_avaliacao
    FOREIGN KEY (id_avaliacao) REFERENCES avaliacao (id_avaliacao) ON DELETE CASCADE,
  CONSTRAINT fk_comentario_usuario
    FOREIGN KEY (id_usuario)  REFERENCES usuario    (id_usuario)
);

-- ─── Favoritos ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS favorito (
  id_favorito INT       NOT NULL AUTO_INCREMENT,
  id_usuario  INT       NOT NULL,
  id_produto  INT       NOT NULL,
  criado_em   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_favorito        PRIMARY KEY (id_favorito),
  CONSTRAINT uq_favorito        UNIQUE (id_usuario, id_produto),
  CONSTRAINT fk_favorito_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario) ON DELETE CASCADE,
  CONSTRAINT fk_favorito_produto
    FOREIGN KEY (id_produto) REFERENCES produto (id_produto) ON DELETE CASCADE
);

-- ─── View: histórico de compras ──────────────────────────────
CREATE OR REPLACE VIEW historico_compra AS
SELECT
  p.id_pedido,
  p.id_usuario,
  pi.id_produto,
  prod.nome            AS nome_produto,
  prod.foto_capa,
  cat.nome             AS categoria,
  pi.quantidade,
  pi.preco_unitario,
  pi.data_viagem,
  p.status_            AS status_pedido,
  pg.status_pagamento,
  pg.metodo,
  p.criado_em
FROM pedido p
JOIN pedido_item pi   ON p.id_pedido    = pi.id_pedido
JOIN produto prod     ON pi.id_produto  = prod.id_produto
JOIN categoria cat    ON prod.id_categoria = cat.id_categoria
LEFT JOIN pagamento pg ON p.id_pedido   = pg.id_pedido;

-- ─── View: média de notas por produto ────────────────────────
CREATE OR REPLACE VIEW produto_nota_media AS
SELECT
  id_produto,
  ROUND(AVG(nota), 1) AS media_nota,
  COUNT(*)            AS total_avaliacoes
FROM avaliacao
GROUP BY id_produto;

-- ============================================================
--  SEED DATA
-- ============================================================

-- Admin padrão (senha: admin123 — troque em produção!)
-- Hash bcrypt de 'admin123'
INSERT IGNORE INTO usuario (nome, email, senha, tipo) VALUES
  ('Administrador', 'admin@aquatrip.com',
   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uZutLFhOi', 2);

-- Categorias
INSERT IGNORE INTO categoria (nome, descricao, slug) VALUES
  ('Aquário',    'Visitas a aquários do mundo inteiro',     'aquario'),
  ('Expedição',  'Expedições e aventuras aquáticas',        'expedicao');

-- Produtos — Aquários
INSERT INTO produto (id_categoria, nome, descricao, local_, regiao, preco, duracao_dias, foto_capa) VALUES
  (1, 'Georgia Aquarium',
   'O maior aquário do hemisfério ocidental com mais de 38 milhões de litros de água e 100.000 animais marinhos. Inclui voos, hotel 4★ e guia bilíngue.',
   'Atlanta, Geórgia — EUA', 'Américas', 8500.00, 7, '/img/georgia_aquarium.jpg'),

  (1, 'Aquário de Santos',
   'O mais antigo aquário público do Brasil, com fauna marinha da costa atlântica.',
   'Santos, SP — Brasil', 'América do Sul', 180.00, 1, '/img/aquario_santos.jpg'),

  (1, 'AquaRio',
   'O maior aquário da América do Sul, localizado no Pier Mauá. Inclui o famoso túnel subaquático.',
   'Rio de Janeiro, RJ — Brasil', 'América do Sul', 250.00, 1, '/img/aquario_rio.jpg'),

  (1, 'Okinawa Churaumi Aquarium',
   'Um dos maiores do mundo, lar do emblemático tubarão-baleia. Experiência única no Pacífico.',
   'Okinawa — Japão', 'Ásia', 12000.00, 10, '/img/churaumi.jpg'),

  (1, 'Monterey Bay Aquarium',
   'Referência mundial em conservação marinha, com foco na fauna do Oceano Pacífico.',
   'Monterey, Califórnia — EUA', 'Américas', 6800.00, 5, '/img/monterey.jpg');

-- Produtos — Expedições
INSERT INTO produto (id_categoria, nome, descricao, local_, regiao, preco, duracao_dias, dificuldade, foto_capa) VALUES
  (2, 'Mergulho na Ilha Anchieta',
   'Expedição de mergulho autônomo nas águas cristalinas da Ilha Anchieta, com instrutor certificado.',
   'Ubatuba, SP — Brasil', 'América do Sul', 890.00, 2, 'medio', '/img/ilha_anchieta.jpg'),

  (2, 'Observação de Baleias — Abrolhos',
   'Expedição náutica ao Parque Nacional Marinho dos Abrolhos na temporada das baleias jubarte (jul–nov).',
   'Abrolhos, BA — Brasil', 'América do Sul', 2200.00, 4, 'facil', '/img/abrolhos.jpg'),

  (2, 'Passeio de Escuna — Búzios',
   'Tour costeiro ao pôr do sol pelas praias de Búzios, com parada para snorkeling.',
   'Búzios, RJ — Brasil', 'América do Sul', 350.00, 1, 'facil', '/img/buzios.jpg'),

  (2, 'Snorkeling nas Maldivas',
   'Expedição premium de snorkeling e mergulho nos recifes de coral das Maldivas.',
   'Atol de Malé — Maldivas', 'Ásia', 15000.00, 8, 'medio', '/img/maldivas.jpg'),

  (2, 'Kayak na Lagoa Azul — Bonito',
   'Passeio de caiaque pelas águas transparentes de Bonito, o paraíso das águas doces.',
   'Bonito, MS — Brasil', 'América do Sul', 480.00, 2, 'facil', '/img/bonito.jpg');

-- Imagens dos produtos (Georgia Aquarium como exemplo completo)
INSERT INTO produto_imagem (id_produto, url_imagem, alt_texto, principal, ordem) VALUES
  (1, '/img/georgia_aquarium.jpg',   'Vista principal do tanque oceânico', 1, 1),
  (1, '/img/tubarao_georgia.avif',   'Tubarão-baleia nadando no tanque',   0, 2),
  (1, '/img/cardume_peixes.avif',    'Cardume de peixes coloridos',        0, 3),
  (1, '/img/raias_georgia.webp',     'Raias no túnel subaquático',         0, 4),
  (1, '/img/mergulhador_georgia.avif','Mergulhadores no tanque principal',  0, 5);
