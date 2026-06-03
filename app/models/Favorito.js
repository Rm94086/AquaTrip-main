const pool = require('../config/database');

const Favorito = {
  async toggle({ id_usuario, id_produto }) {
    const [rows] = await pool.query(
      'SELECT id_favorito FROM favorito WHERE id_usuario = ? AND id_produto = ? LIMIT 1',
      [id_usuario, id_produto]
    );
    if (rows.length) {
      await pool.query('DELETE FROM favorito WHERE id_favorito = ?', [rows[0].id_favorito]);
      return false; // removido
    }
    await pool.query('INSERT INTO favorito (id_usuario, id_produto) VALUES (?, ?)', [id_usuario, id_produto]);
    return true; // adicionado
  },

  async isFavorito(id_usuario, id_produto) {
    const [rows] = await pool.query(
      'SELECT 1 FROM favorito WHERE id_usuario = ? AND id_produto = ? LIMIT 1',
      [id_usuario, id_produto]
    );
    return rows.length > 0;
  },

  async findByUsuario(id_usuario) {
    const [rows] = await pool.query(
      `SELECT f.criado_em, p.*,
              c.nome AS categoria, c.slug AS categoria_slug,
              COALESCE(n.media_nota, 0) AS media_nota,
              COALESCE(n.total_avaliacoes, 0) AS total_avaliacoes
       FROM favorito f
       JOIN produto p ON p.id_produto = f.id_produto
       JOIN categoria c ON c.id_categoria = p.id_categoria
       LEFT JOIN produto_nota_media n ON n.id_produto = p.id_produto
       WHERE f.id_usuario = ?
       ORDER BY f.criado_em DESC`,
      [id_usuario]
    );
    return rows;
  },

  async idsDoUsuario(id_usuario) {
    const [rows] = await pool.query(
      'SELECT id_produto FROM favorito WHERE id_usuario = ?',
      [id_usuario]
    );
    return rows.map(r => r.id_produto);
  },
};

module.exports = Favorito;
