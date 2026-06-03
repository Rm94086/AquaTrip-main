const Produto   = require('../models/Produto');
const Avaliacao = require('../models/Avaliacao');
const Favorito  = require('../models/Favorito');

const produtoController = {
  async aquarios(req, res) {
    try {
      const { regiao, preco_max } = req.query;
      const produtos = await Produto.findAll({ slug_categoria: 'aquario', regiao, preco_max });
      const favoritosIds = req.session.usuario
        ? await Favorito.idsDoUsuario(req.session.usuario.id_usuario)
        : [];
      res.render('pages/aquarios', { produtos, favoritosIds });
    } catch (err) {
      console.error('[aquarios]', err);
      res.render('pages/aquarios', { produtos: [], favoritosIds: [] });
    }
  },

  async expedicoes(req, res) {
    try {
      const { regiao, dificuldade, preco_max } = req.query;
      const produtos = await Produto.findAll({ slug_categoria: 'expedicao', regiao, preco_max });
      const favoritosIds = req.session.usuario
        ? await Favorito.idsDoUsuario(req.session.usuario.id_usuario)
        : [];
      res.render('pages/expedicoes', { produtos, favoritosIds });
    } catch (err) {
      console.error('[expedicoes]', err);
      res.render('pages/expedicoes', { produtos: [], favoritosIds: [] });
    }
  },

  async detalhe(req, res) {
    try {
      const produto = await Produto.findById(req.params.id);
      if (!produto) return res.status(404).render('pages/erro', { codigo: 404, mensagem: 'Produto não encontrado.' });

      const imagens    = await Produto.getImagens(produto.id_produto);
      const avaliacoes = await Avaliacao.findByProduto(produto.id_produto);
      const isFav      = req.session.usuario
        ? await Favorito.isFavorito(req.session.usuario.id_usuario, produto.id_produto)
        : false;

      const nomeView = produto.id_produto === 4 ? 'pages/produto_churaumi' : 'pages/produto';
      res.render(nomeView, { produto, imagens, avaliacoes, isFav });
    } catch (err) {
      console.error('[produto.detalhe]', err);
      res.status(500).render('pages/erro', { codigo: 500, mensagem: 'Erro interno.' });
    }
  },
};

module.exports = produtoController;
