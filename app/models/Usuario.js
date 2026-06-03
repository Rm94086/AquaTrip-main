const pool = require('../config/database');

const Usuario = {
  async findByEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM usuario WHERE email = ? LIMIT 1',
      [email]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id_usuario, nome, email, tipo, criado_em FROM usuario WHERE id_usuario = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },

  async create({ nome, email, senha }) {
    const [result] = await pool.query(
      'INSERT INTO usuario (nome, email, senha) VALUES (?, ?, ?)',
      [nome, email, senha]
    );
    return result.insertId;
  },

  async updateUltimoAcesso(id) {
    await pool.query(
      'UPDATE usuario SET ultimo_acesso = NOW() WHERE id_usuario = ?',
      [id]
    );
  },

  async listAll({ limit = 50, offset = 0 } = {}) {
    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nome, u.email, u.tipo, u.criado_em, u.ultimo_acesso,
              p.nome_usuario, p.foto_usuario
       FROM usuario u
       LEFT JOIN perfil p ON p.id_usuario = u.id_usuario
       ORDER BY u.criado_em DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );
    return rows;
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM usuario');
    return rows[0].total;
  },

  async deleteById(id) {
    await pool.query('DELETE FROM usuario WHERE id_usuario = ?', [id]);
  },
};

module.exports = Usuario;
