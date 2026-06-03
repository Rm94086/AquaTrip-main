const pool = require('../config/database');

const Pedido = {
  async create({ id_usuario, total, itens }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [r] = await conn.query(
        'INSERT INTO pedido (id_usuario, total) VALUES (?, ?)',
        [id_usuario, total]
      );
      const id_pedido = r.insertId;

      for (const item of itens) {
        await conn.query(
          `INSERT INTO pedido_item (id_pedido, id_produto, quantidade, preco_unitario, data_viagem)
           VALUES (?, ?, ?, ?, ?)`,
          [id_pedido, item.id_produto, item.quantidade, item.preco, item.data_viagem]
        );
      }

      await conn.commit();
      return id_pedido;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async createPagamento({ id_pedido, id_usuario, valor, metodo }) {
    const [r] = await pool.query(
      'INSERT INTO pagamento (id_pedido, id_usuario, valor, metodo) VALUES (?, ?, ?, ?)',
      [id_pedido, id_usuario, valor, metodo || 'mercado_pago']
    );
    return r.insertId;
  },

  async aprovarPagamento(id_pedido) {
    await pool.query(
      `UPDATE pedido     SET status_ = 'pago'      WHERE id_pedido = ?;`,
      [id_pedido]
    );
    await pool.query(
      `UPDATE pagamento SET status_pagamento = 'aprovado' WHERE id_pedido = ?`,
      [id_pedido]
    );
  },

  async findByUsuario(id_usuario) {
    const [rows] = await pool.query(
      `SELECT hc.*
       FROM historico_compra hc
       WHERE hc.id_usuario = ?
       ORDER BY hc.criado_em DESC`,
      [id_usuario]
    );
    return rows;
  },

  async findById(id_pedido) {
    const [rows] = await pool.query(
      `SELECT p.*, pg.status_pagamento, pg.metodo
       FROM pedido p
       LEFT JOIN pagamento pg ON pg.id_pedido = p.id_pedido
       WHERE p.id_pedido = ? LIMIT 1`,
      [id_pedido]
    );
    return rows[0] || null;
  },

  async receitaMensal() {
    const [rows] = await pool.query(
      `SELECT COALESCE(SUM(valor), 0) AS total
       FROM pagamento
       WHERE status_pagamento = 'aprovado'
         AND MONTH(criado_em) = MONTH(NOW())
         AND YEAR(criado_em)  = YEAR(NOW())`
    );
    return rows[0].total;
  },

  async countTotal() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM pedido');
    return rows[0].total;
  },
};

module.exports = Pedido;
