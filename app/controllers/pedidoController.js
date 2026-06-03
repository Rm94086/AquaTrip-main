const Pedido   = require('../models/Pedido');
const Carrinho = require('../models/Carrinho');

const pedidoController = {
  async ingressos(req, res) {
    try {
      const historico = await Pedido.findByUsuario(req.session.usuario.id_usuario);

      const tickets = historico.map(h => ({
        type:   h.categoria === 'Aquário' ? 'aquario' : 'expedicao',
        tag:    h.categoria,
        title:  h.nome_produto,
        sub:    `${h.quantidade} pessoa${h.quantidade > 1 ? 's' : ''}`,
        date:   new Date(h.data_viagem).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }),
        place:  '',
        code:   `#${String(h.id_pedido).padStart(6, '0')}`,
        status: h.status_pedido === 'pago' ? 'valido' : h.status_pedido === 'cancelado' ? 'exp' : 'exp',
      }));

      const total  = tickets.length;
      const validos = tickets.filter(t => t.status === 'valido').length;
      const usados  = tickets.filter(t => t.status === 'used').length;

      res.render('pages/ingressos', { tickets, total, validos, usados });
    } catch (err) {
      console.error('[ingressos]', err);
      res.render('pages/ingressos', { tickets: [], total: 0, validos: 0, usados: 0 });
    }
  },

  async viagens(req, res) {
    try {
      const historico = await Pedido.findByUsuario(req.session.usuario.id_usuario);
      res.render('pages/viajens', { historico });
    } catch (err) {
      console.error('[viagens]', err);
      res.render('pages/viajens', { historico: [] });
    }
  },

  async criarDoPagamento(req, res) {
    try {
      const { id_produto, quantidade, data_viagem, metodo = 'mercado_pago' } = req.body;
      const id_usuario = req.session.usuario.id_usuario;

      const Produto = require('../models/Produto');
      const produto = await Produto.findById(Number(id_produto));
      if (!produto) return res.status(404).json({ ok: false, erro: 'Produto não encontrado.' });

      const total = produto.preco * Number(quantidade);
      const id_pedido = await Pedido.create({
        id_usuario,
        total,
        itens: [{ id_produto: produto.id_produto, quantidade: Number(quantidade), preco: produto.preco, data_viagem }],
      });

      await Pedido.createPagamento({ id_pedido, id_usuario, valor: total, metodo });
      await Pedido.aprovarPagamento(id_pedido);

      res.json({ ok: true, id_pedido });
    } catch (err) {
      console.error('[pedido.criar]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao criar pedido.' });
    }
  },

  async criarDoCarrinho(req, res) {
    try {
      const id_usuario = req.session.usuario.id_usuario;
      const itens      = await Carrinho.getItems(id_usuario);
      if (!itens.length) return res.status(400).json({ ok: false, erro: 'Carrinho vazio.' });

      const total = itens.reduce((s, i) => s + i.preco * i.quantidade, 0);
      const id_pedido = await Pedido.create({
        id_usuario,
        total,
        itens: itens.map(i => ({ id_produto: i.id_produto, quantidade: i.quantidade, preco: i.preco, data_viagem: i.data_viagem })),
      });

      await Pedido.createPagamento({ id_pedido, id_usuario, valor: total, metodo: req.body.metodo || 'mercado_pago' });
      await Carrinho.clear(id_usuario);

      res.json({ ok: true, id_pedido });
    } catch (err) {
      console.error('[pedido.criarDoCarrinho]', err);
      res.status(500).json({ ok: false, erro: 'Erro ao finalizar pedido.' });
    }
  },
};

module.exports = pedidoController;
