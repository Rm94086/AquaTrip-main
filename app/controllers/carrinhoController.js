const Carrinho = require('../models/Carrinho');

const carrinhoController = {
  async get(req, res) {
    try {
      const itens = await Carrinho.getItems(req.session.usuario.id_usuario);
      const total = itens.reduce((s, i) => s + i.preco * i.quantidade, 0);
      res.json({ ok: true, data: { itens, total } });
    } catch (err) {
      console.error('[carrinho.get]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao buscar carrinho.' });
    }
  },

  async add(req, res) {
    try {
      const { id_produto, quantidade = 1, data_viagem } = req.body;
      if (!id_produto || !data_viagem) {
        return res.status(400).json({ ok: false, erro: 'id_produto e data_viagem são obrigatórios.' });
      }
      await Carrinho.addItem({
        id_usuario: req.session.usuario.id_usuario,
        id_produto:  Number(id_produto),
        quantidade:  Number(quantidade),
        data_viagem,
      });
      const total_itens = await Carrinho.count(req.session.usuario.id_usuario);
      res.json({ ok: true, total_itens });
    } catch (err) {
      console.error('[carrinho.add]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao adicionar item.' });
    }
  },

  async remove(req, res) {
    try {
      await Carrinho.removeItem({
        id_usuario: req.session.usuario.id_usuario,
        id_item:    Number(req.params.id),
      });
      res.json({ ok: true });
    } catch (err) {
      console.error('[carrinho.remove]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao remover item.' });
    }
  },
};

module.exports = carrinhoController;
