const pool = require('../config/database');

const Carrinho = {
  async findOrCreate(id_usuario) {
    let [rows] = await pool.query(
      'SELECT id_carrinho FROM carrinho WHERE id_usuario = ? LIMIT 1',
      [id_usuario]
    );
    if (rows.length) return rows[0].id_carrinho;

    const [result] = await pool.query(
      'INSERT INTO carrinho (id_usuario) VALUES (?)',
      [id_usuario]
    );
    return result.insertId;
  },

  async getItems(id_usuario) {
    const [rows] = await pool.query(
      `SELECT ci.id_item, ci.id_produto, ci.quantidade, ci.data_viagem,
              p.nome, p.preco, p.foto_capa, c.slug AS categoria_slug
       FROM carrinho ca
       JOIN carrinho_item ci ON ci.id_carrinho = ca.id_carrinho
       JOIN produto p        ON p.id_produto   = ci.id_produto
       JOIN categoria c      ON c.id_categoria = p.id_categoria
       WHERE ca.id_usuario = ?
       ORDER BY ci.criado_em DESC`,
      [id_usuario]
    );
    return rows;
  },

  async addItem({ id_usuario, id_produto, quantidade, data_viagem }) {
    const id_carrinho = await this.findOrCreate(id_usuario);
    await pool.query(
      `INSERT INTO carrinho_item (id_carrinho, id_produto, quantidade, data_viagem)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE quantidade = quantidade + VALUES(quantidade)`,
      [id_carrinho, id_produto, quantidade, data_viagem]
    );
  },

  async removeItem({ id_usuario, id_item }) {
    await pool.query(
      `DELETE ci FROM carrinho_item ci
       JOIN carrinho ca ON ca.id_carrinho = ci.id_carrinho
       WHERE ci.id_item = ? AND ca.id_usuario = ?`,
      [id_item, id_usuario]
    );
  },

  async clear(id_usuario) {
    await pool.query(
      `DELETE ci FROM carrinho_item ci
       JOIN carrinho ca ON ca.id_carrinho = ci.id_carrinho
       WHERE ca.id_usuario = ?`,
      [id_usuario]
    );
  },

  async count(id_usuario) {
    const [rows] = await pool.query(
      `SELECT COALESCE(SUM(ci.quantidade), 0) AS total
       FROM carrinho ca
       LEFT JOIN carrinho_item ci ON ci.id_carrinho = ca.id_carrinho
       WHERE ca.id_usuario = ?`,
      [id_usuario]
    );
    return Number(rows[0].total);
  },
};

module.exports = Carrinho;
