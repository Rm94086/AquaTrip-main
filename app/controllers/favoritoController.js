const Favorito = require('../models/Favorito');

const favoritoController = {
  async toggle(req, res) {
    try {
      const { id_produto } = req.body;
      if (!id_produto) return res.status(400).json({ ok: false, erro: 'id_produto é obrigatório.' });

      const adicionado = await Favorito.toggle({
        id_usuario: req.session.usuario.id_usuario,
        id_produto:  Number(id_produto),
      });
      res.json({ ok: true, favorito: adicionado });
    } catch (err) {
      console.error('[favorito.toggle]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao atualizar favorito.' });
    }
  },

  async list(req, res) {
    try {
      const favoritos = await Favorito.findByUsuario(req.session.usuario.id_usuario);
      res.json({ ok: true, data: favoritos });
    } catch (err) {
      console.error('[favorito.list]', err);
      res.status(500).json({ ok: false, erro: 'Erro interno.' });
    }
  },
};

module.exports = favoritoController;
