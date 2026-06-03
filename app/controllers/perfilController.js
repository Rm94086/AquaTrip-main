const Perfil  = require('../models/Perfil');
const Usuario = require('../models/Usuario');

const perfilController = {

  async show(req, res) {
    try {
      const perfil = await Perfil.findByUsuario(req.session.usuario.id_usuario);
      res.render('pages/perfil', { perfil: perfil || null });
    } catch (err) {
      console.error('[perfil.show]', err);
      res.render('pages/perfil', { perfil: null });
    }
  },

  async getApi(req, res) {
    try {
      const [usuario, perfil] = await Promise.all([
        Usuario.findById(req.session.usuario.id_usuario),
        Perfil.findByUsuario(req.session.usuario.id_usuario),
      ]);
      res.json({ ok: true, data: { ...usuario, ...perfil } });
    } catch (err) {
      console.error('[perfil.getApi]', err);
      res.status(500).json({ ok: false, erro: 'Erro interno.' });
    }
  },

  async updateApi(req, res) {
    try {
      const { nome_usuario, bio } = req.body;
      const id_usuario = req.session.usuario.id_usuario;

      let foto_usuario = null;
      if (req.file) {
        foto_usuario = '/uploads/perfil/' + req.file.filename;
      }

      await Perfil.upsert({
        id_usuario,
        nome_usuario: nome_usuario || req.session.usuario.nome_usuario,
        bio:          bio || null,
        foto_usuario,
      });

      // Sincroniza sessão com os novos dados do perfil
      // para o header atualizar imediatamente em todas as páginas
      const perfilAtualizado = await Perfil.findByUsuario(id_usuario);
      req.session.usuario = {
        ...req.session.usuario,
        nome_usuario: perfilAtualizado.nome_usuario,
        foto_usuario: perfilAtualizado.foto_usuario,
      };

      req.session.save(err => {
        if (err) console.error('[perfil.updateApi] session.save:', err);
        res.json({ ok: true });
      });

    } catch (err) {
      console.error('[perfil.updateApi]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao salvar perfil.' });
    }
  },

};

module.exports = perfilController;
