const pool = require('../config/database');

const Avaliacao = {
  async create({ id_usuario, id_produto, nota, titulo, texto }) {
    const [r] = await pool.query(
      `INSERT INTO avaliacao (id_usuario, id_produto, nota, titulo, texto)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE nota = VALUES(nota), titulo = VALUES(titulo), texto = VALUES(texto)`,
      [id_usuario, id_produto, nota, titulo || null, texto || null]
    );
    return r.insertId || r.affectedRows;
  },

  async findByProduto(id_produto, { limit = 20 } = {}) {
    const [rows] = await pool.query(
      `SELECT a.*, u.nome AS nome_usuario, p.foto_usuario
       FROM avaliacao a
       JOIN usuario u ON u.id_usuario = a.id_usuario
       LEFT JOIN perfil p ON p.id_usuario = a.id_usuario
       WHERE a.id_produto = ?
       ORDER BY a.criado_em DESC
       LIMIT ?`,
      [id_produto, limit]
    );
    return rows;
  },

  async findByUsuario(id_usuario) {
    const [rows] = await pool.query(
      `SELECT a.*, prod.nome AS nome_produto, prod.foto_capa
       FROM avaliacao a
       JOIN produto prod ON prod.id_produto = a.id_produto
       WHERE a.id_usuario = ?
       ORDER BY a.criado_em DESC`,
      [id_usuario]
    );
    return rows;
  },

  async findByUsuarioEProduto(id_usuario, id_produto) {
    const [rows] = await pool.query(
      'SELECT * FROM avaliacao WHERE id_usuario = ? AND id_produto = ? LIMIT 1',
      [id_usuario, id_produto]
    );
    return rows[0] || null;
  },
};

module.exports = Avaliacao;
