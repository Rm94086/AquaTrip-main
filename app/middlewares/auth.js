/** Bloqueia acesso se não autenticado. Salva a URL para redirecionar após login. */
function requireAuth(req, res, next) {
  if (!req.session.usuario) {
    req.session.redirectTo = req.originalUrl;
    return res.redirect('/login');
  }
  next();
}

/** Bloqueia acesso se não for admin (tipo 2). */
function requireAdmin(req, res, next) {
  if (!req.session.usuario) {
    req.session.redirectTo = req.originalUrl;
    return res.redirect('/login');
  }
  if (req.session.usuario.tipo !== 2) {
    return res.status(403).render('pages/erro', {
      codigo: 403,
      mensagem: 'Acesso restrito a administradores.',
    });
  }
  next();
}

/** Se já estiver logado, redireciona para /perfil (para login e cadastro). */
function redirectIfAuth(req, res, next) {
  if (req.session.usuario) return res.redirect('/perfil');
  next();
}

/** Injeta `res.locals.usuario` em todas as views, sem bloquear. */
function optionalAuth(req, res, next) {
  res.locals.usuario = req.session.usuario || null;
  next();
}

module.exports = { requireAuth, requireAdmin, redirectIfAuth, optionalAuth };
