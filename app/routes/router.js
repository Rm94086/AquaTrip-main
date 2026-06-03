const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

const { requireAuth, requireAdmin, redirectIfAuth } = require('../middlewares/auth');

const authController      = require('../controllers/authController');
const perfilController    = require('../controllers/perfilController');
const produtoController   = require('../controllers/produtoController');
const carrinhoController  = require('../controllers/carrinhoController');
const pedidoController    = require('../controllers/pedidoController');
const avaliacaoController = require('../controllers/avaliacaoController');
const favoritoController  = require('../controllers/favoritoController');
const adminController     = require('../controllers/adminController');

// ── Upload de foto de perfil ──────────────────────────────────
const uploadDir = path.join(__dirname, '../../app/public/uploads/perfil');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `user_${req.session.usuario.id_usuario}_${Date.now()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// ── Páginas públicas ──────────────────────────────────────────
router.get('/', (req, res) => res.render('pages/index'));
router.get('/contato', (req, res) => res.render('pages/contato'));
router.get('/header',  (req, res) => res.render('partials/header'));

// ── Auth ──────────────────────────────────────────────────────
router.get('/login',    redirectIfAuth, authController.showLogin);
router.get('/cadastro', redirectIfAuth, authController.showCadastro);
router.post('/login',    authController.login);
router.post('/cadastro', authController.cadastro);
router.get('/logout',   authController.logout);

// ── Catálogos ─────────────────────────────────────────────────
router.get('/aquarios',   produtoController.aquarios);
router.get('/expedicoes', produtoController.expedicoes);

// ── Detalhe de produto ────────────────────────────────────────
router.get('/produto/:id',        produtoController.detalhe);
router.get('/produto_churaumi',   (req, res) => res.redirect('/produto/4'));
// Rota legada /produto (sem id) → redireciona para Georgia Aquarium
router.get('/produto',            (req, res) => res.redirect('/produto/1'));

// ── Pagamento ─────────────────────────────────────────────────
router.get('/dados_pagamento', requireAuth, (req, res) => res.render('pages/dados_pagamento'));
router.get('/mercado-pago',    requireAuth, (req, res) => res.render('pages/mercado-pago'));

// ── Avaliação ─────────────────────────────────────────────────
router.get('/avaliacao', avaliacaoController.show);

// ── Perfil (página HTML) ──────────────────────────────────────
router.get('/perfil', requireAuth, perfilController.show);

// ── Ingressos / Viagens (requer login) ───────────────────────
router.get('/ingressos', requireAuth, pedidoController.ingressos);
router.get('/viajens',   requireAuth, pedidoController.viagens);

// ── Admin ─────────────────────────────────────────────────────
router.get('/admin', requireAdmin, adminController.dashboard);

// ─────────────────────────────────────────────────────────────
//  API REST (/api/...)
// ─────────────────────────────────────────────────────────────

// Perfil
router.get('/api/perfil',  requireAuth, perfilController.getApi);
router.put('/api/perfil',  requireAuth, upload.single('foto'), perfilController.updateApi);

// Carrinho
router.get('/api/carrinho',            requireAuth, carrinhoController.get);
router.post('/api/carrinho',           requireAuth, carrinhoController.add);
router.delete('/api/carrinho/:id',     requireAuth, carrinhoController.remove);

// Pedidos / Checkout
router.post('/api/pedido',             requireAuth, pedidoController.criarDoPagamento);
router.post('/api/pedido/carrinho',    requireAuth, pedidoController.criarDoCarrinho);

// Avaliações
router.post('/api/avaliacao',          requireAuth, avaliacaoController.submit);
router.get('/api/avaliacoes/:id',      avaliacaoController.listPorProduto);

// Favoritos
router.post('/api/favorito',           requireAuth, favoritoController.toggle);
router.get('/api/favoritos',           requireAuth, favoritoController.list);

// Admin API
router.get('/api/admin/stats',         requireAdmin, adminController.apiStats);
router.get('/api/admin/usuarios',      requireAdmin, adminController.apiUsuarios);
router.get('/api/admin/pacotes',       requireAdmin, adminController.apiPacotes);
router.delete('/api/admin/usuario/:id', requireAdmin, adminController.deleteUsuario);

module.exports = router;
