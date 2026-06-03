const Usuario = require('../models/Usuario');
const Produto = require('../models/Produto');
const Pedido  = require('../models/Pedido');

const adminController = {
  async dashboard(req, res) {
    try {
      const [totalUsuarios, totalProdutos, receitaMensal, totalPedidos] = await Promise.all([
        Usuario.count(),
        Produto.countAtivos(),
        Pedido.receitaMensal(),
        Pedido.countTotal(),
      ]);
      res.render('pages/admin', {
        stats: {
          totalUsuarios,
          totalProdutos,
          receitaMensal: Number(receitaMensal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          totalPedidos,
        },
      });
    } catch (err) {
      console.error('[admin.dashboard]', err);
      res.render('pages/admin', { stats: { totalUsuarios: 0, totalProdutos: 0, receitaMensal: 'R$ 0', totalPedidos: 0 } });
    }
  },

  // ── API endpoints ─────────────────────────────────────────

  async apiStats(req, res) {
    try {
      const [totalUsuarios, totalProdutos, receitaMensal, totalPedidos] = await Promise.all([
        Usuario.count(),
        Produto.countAtivos(),
        Pedido.receitaMensal(),
        Pedido.countTotal(),
      ]);
      res.json({ ok: true, data: { totalUsuarios, totalProdutos, receitaMensal, totalPedidos } });
    } catch (err) {
      res.status(500).json({ ok: false, erro: 'Erro interno.' });
    }
  },

  async apiUsuarios(req, res) {
    try {
      const usuarios = await Usuario.listAll({ limit: 100 });
      res.json({ ok: true, data: usuarios });
    } catch (err) {
      res.status(500).json({ ok: false, erro: 'Erro interno.' });
    }
  },

  async apiPacotes(req, res) {
    try {
      const pacotes = await Produto.listAll({ limit: 100 });
      res.json({ ok: true, data: pacotes });
    } catch (err) {
      res.status(500).json({ ok: false, erro: 'Erro interno.' });
    }
  },

  async deleteUsuario(req, res) {
    try {
      const id = Number(req.params.id);
      if (id === req.session.usuario.id_usuario) {
        return res.status(400).json({ ok: false, erro: 'Não é possível excluir o próprio usuário.' });
      }
      await Usuario.deleteById(id);
      res.json({ ok: true });
    } catch (err) {
      console.error('[admin.deleteUsuario]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao excluir usuário.' });
    }
  },
};

module.exports = adminController;
