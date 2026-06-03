const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const Perfil  = require('../models/Perfil');

const authController = {

  showLogin(req, res) {
    if (req.session.usuario) return res.redirect('/perfil');
    const erro = req.session.erro || null;
    delete req.session.erro;
    res.render('pages/login', { erro });
  },

  showCadastro(req, res) {
    if (req.session.usuario) return res.redirect('/perfil');
    const erro = req.session.erro || null;
    delete req.session.erro;
    res.render('pages/cadastro', { erro });
  },

  async login(req, res) {
    const { email, senha } = req.body;

    if (!email || !senha) {
      req.session.erro = 'Preencha e-mail e senha.';
      return res.redirect('/login');
    }

    try {
      const usuario = await Usuario.findByEmail(email.trim().toLowerCase());

      if (!usuario) {
        req.session.erro = 'E-mail ou senha incorretos.';
        return res.redirect('/login');
      }

      const senhaValida = await bcrypt.compare(senha, usuario.senha);
      if (!senhaValida) {
        req.session.erro = 'E-mail ou senha incorretos.';
        return res.redirect('/login');
      }

      await Usuario.updateUltimoAcesso(usuario.id_usuario);

      // Busca foto e username do perfil para exibir no header
      const perfil = await Perfil.findByUsuario(usuario.id_usuario);

      const dadosUsuario = {
        id_usuario:   usuario.id_usuario,
        nome:         usuario.nome,
        email:        usuario.email,
        tipo:         usuario.tipo,
        nome_usuario: perfil?.nome_usuario || usuario.nome.split(' ')[0],
        foto_usuario: perfil?.foto_usuario || null,
      };

      // Salva URL pretendida ANTES de regenerar a sessão (regenerate apaga tudo)
      const destino = req.session.redirectTo || (usuario.tipo === 2 ? '/admin' : '/perfil');

      // regenerate: novo session ID → previne session fixation attack
      req.session.regenerate(errRegen => {
        if (errRegen) {
          console.error('[login] regenerate:', errRegen);
          return res.redirect('/login');
        }

        req.session.usuario = dadosUsuario;

        // save: garante gravação no store ANTES do redirect (elimina race condition)
        req.session.save(errSave => {
          if (errSave) {
            console.error('[login] save:', errSave);
            return res.redirect('/login');
          }
          return res.redirect(destino);
        });
      });

    } catch (err) {
      console.error('[login]', err);
      req.session.erro = 'Erro interno. Tente novamente.';
      return res.redirect('/login');
    }
  },

  async cadastro(req, res) {
    const { nome, email, senha } = req.body;
    const confirmaSenha = req.body['confirma-senha'];

    if (!nome || !email || !senha) {
      req.session.erro = 'Preencha todos os campos.';
      return res.redirect('/cadastro');
    }
    if (nome.trim().length < 3) {
      req.session.erro = 'O nome deve ter no mínimo 3 caracteres.';
      return res.redirect('/cadastro');
    }
    if (senha.length < 8) {
      req.session.erro = 'A senha deve ter no mínimo 8 caracteres.';
      return res.redirect('/cadastro');
    }
    if (confirmaSenha && senha !== confirmaSenha) {
      req.session.erro = 'As senhas não coincidem.';
      return res.redirect('/cadastro');
    }

    try {
      const existe = await Usuario.findByEmail(email.trim().toLowerCase());
      if (existe) {
        req.session.erro = 'Este e-mail já está cadastrado.';
        return res.redirect('/cadastro');
      }

      const hash = await bcrypt.hash(senha, 12);
      const id   = await Usuario.create({
        nome:  nome.trim(),
        email: email.trim().toLowerCase(),
        senha: hash,
      });

      const nomeUsuario = nome.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || `user${id}`;
      await Perfil.upsert({
        id_usuario:   id,
        nome_usuario: nomeUsuario,
        bio:          null,
        foto_usuario: null,
      });

      const dadosUsuario = {
        id_usuario:   id,
        nome:         nome.trim(),
        email:        email.trim().toLowerCase(),
        tipo:         1,
        nome_usuario: nomeUsuario,
        foto_usuario: null,
      };

      req.session.regenerate(errRegen => {
        if (errRegen) {
          console.error('[cadastro] regenerate:', errRegen);
          return res.redirect('/cadastro');
        }

        req.session.usuario = dadosUsuario;

        req.session.save(errSave => {
          if (errSave) {
            console.error('[cadastro] save:', errSave);
            return res.redirect('/cadastro');
          }
          return res.redirect('/perfil');
        });
      });

    } catch (err) {
      console.error('[cadastro]', err);
      req.session.erro = 'Erro interno. Tente novamente.';
      return res.redirect('/cadastro');
    }
  },

  logout(req, res) {
    req.session.destroy(err => {
      if (err) console.error('[logout]', err);
      // Nome do cookie definido em app.js → name: 'aquatrip.sid'
      res.clearCookie('aquatrip.sid');
      res.redirect('/login');
    });
  },

};

module.exports = authController;
