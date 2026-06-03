const pool = require('../config/database');

const Perfil = {
  async findByUsuario(id_usuario) {
    const [rows] = await pool.query(
      'SELECT * FROM perfil WHERE id_usuario = ? LIMIT 1',
      [id_usuario]
    );
    return rows[0] || null;
  },

  async upsert({ id_usuario, nome_usuario, bio, foto_usuario }) {
    await pool.query(
      `INSERT INTO perfil (id_usuario, nome_usuario, bio, foto_usuario)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         nome_usuario = VALUES(nome_usuario),
         bio          = VALUES(bio),
         foto_usuario = COALESCE(VALUES(foto_usuario), foto_usuario)`,
      [id_usuario, nome_usuario, bio || null, foto_usuario || null]
    );
  },
};

module.exports = Perfil;
