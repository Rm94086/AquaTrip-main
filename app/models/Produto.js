const pool = require('../config/database');

const Produto = {
  async findAll({ slug_categoria, regiao, preco_max, limit = 50 } = {}) {
    let sql = `
      SELECT p.*, c.nome AS categoria, c.slug AS categoria_slug,
             COALESCE(n.media_nota, 0) AS media_nota,
             COALESCE(n.total_avaliacoes, 0) AS total_avaliacoes
      FROM produto p
      JOIN categoria c ON c.id_categoria = p.id_categoria
      LEFT JOIN produto_nota_media n ON n.id_produto = p.id_produto
      WHERE p.ativo = 1`;
    const params = [];

    if (slug_categoria) {
      sql += ' AND c.slug = ?';
      params.push(slug_categoria);
    }
    if (regiao) {
      sql += ' AND p.regiao = ?';
      params.push(regiao);
    }
    if (preco_max) {
      sql += ' AND p.preco <= ?';
      params.push(preco_max);
    }

    sql += ' ORDER BY p.criado_em DESC LIMIT ?';
    params.push(limit);

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT p.*, c.nome AS categoria, c.slug AS categoria_slug,
              COALESCE(n.media_nota, 0) AS media_nota,
              COALESCE(n.total_avaliacoes, 0) AS total_avaliacoes
       FROM produto p
       JOIN categoria c ON c.id_categoria = p.id_categoria
       LEFT JOIN produto_nota_media n ON n.id_produto = p.id_produto
       WHERE p.id_produto = ? AND p.ativo = 1 LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  async getImagens(id_produto) {
    const [rows] = await pool.query(
      'SELECT * FROM produto_imagem WHERE id_produto = ? ORDER BY ordem',
      [id_produto]
    );
    return rows;
  },

  async countAtivos() {
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS total FROM produto WHERE ativo = 1'
    );
    return rows[0].total;
  },

  async listAll({ limit = 50, offset = 0 } = {}) {
    const [rows] = await pool.query(
      `SELECT p.*, c.nome AS categoria
       FROM produto p JOIN categoria c ON c.id_categoria = p.id_categoria
       ORDER BY p.criado_em DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );
    return rows;
  },
};

module.exports = Produto;
