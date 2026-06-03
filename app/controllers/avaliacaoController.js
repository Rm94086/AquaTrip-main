const Avaliacao = require('../models/Avaliacao');

const avaliacaoController = {
  async show(req, res) {
    const id_produto = req.query.produto || null;
    const avaliacoes = id_produto ? await Avaliacao.findByProduto(Number(id_produto)) : [];
    const minhaAvaliacao = (req.session.usuario && id_produto)
      ? await Avaliacao.findByUsuarioEProduto(req.session.usuario.id_usuario, Number(id_produto))
      : null;
    res.render('pages/avaliacao', { avaliacoes, minhaAvaliacao, id_produto });
  },

  async submit(req, res) {
    try {
      const { id_produto, nota, titulo, texto } = req.body;
      if (!id_produto || !nota) {
        return res.status(400).json({ ok: false, erro: 'id_produto e nota são obrigatórios.' });
      }
      if (nota < 1 || nota > 5) {
        return res.status(400).json({ ok: false, erro: 'Nota deve estar entre 1 e 5.' });
      }

      await Avaliacao.create({
        id_usuario: req.session.usuario.id_usuario,
        id_produto:  Number(id_produto),
        nota:        Number(nota),
        titulo:      titulo || null,
        texto:       texto  || null,
      });

      res.json({ ok: true });
    } catch (err) {
      console.error('[avaliacao.submit]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao salvar avaliação.' });
    }
  },

  async listPorProduto(req, res) {
    try {
      const rows = await Avaliacao.findByProduto(Number(req.params.id));
      res.json({ ok: true, data: rows });
    } catch (err) {
      console.error('[avaliacao.list]', err);
      res.status(500).json({ ok: false, erro: 'Erro interno.' });
    }
  },
};

module.exports = avaliacaoController;
