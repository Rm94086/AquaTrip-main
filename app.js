require('dotenv').config();

const express    = require('express');
const session    = require('express-session');
const path       = require('path');

const app  = express();
const port = process.env.PORT || 3000;

// ── Teste de conexão com o banco ──────────────────────────────
let dbOnline = false;

async function testarBancoDeDados() {
  try {
    const pool = require('./app/config/database');
    await pool.query('SELECT 1');
    dbOnline = true;
    console.log('✔  Banco de dados conectado com sucesso.');
  } catch (err) {
    dbOnline = false;
    console.error('');
    console.error('╔══════════════════════════════════════════════════════╗');
    console.error('║  ✘  BANCO DE DADOS INDISPONÍVEL                      ║');
    console.error('╠══════════════════════════════════════════════════════╣');
    console.error('║  Erro: ' + err.message.slice(0, 46).padEnd(46) + '  ║');
    console.error('╠══════════════════════════════════════════════════════╣');
    console.error('║  Verifique:                                          ║');
    console.error('║   1. O MySQL está rodando?                           ║');
    console.error('║   2. As credenciais no arquivo .env estão corretas?  ║');
    console.error('║   3. O banco "aquatrip" foi criado? (database.sql)   ║');
    console.error('╚══════════════════════════════════════════════════════╝');
    console.error('');
  }
}

function criarSessionStore() {
  if (!dbOnline) return new session.MemoryStore();

  try {
    const MySQLStore = require('express-mysql-session')(session);
    const store = new MySQLStore({
      host:     process.env.DB_HOST     || 'localhost',
      port:     Number(process.env.DB_PORT) || 3306,
      user:     process.env.DB_USER     || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME     || 'aquatrip',
      createDatabaseTable: true,
      schema: {
        tableName:   'sessions',
        columnNames: { session_id: 'session_id', expires: 'expires', data: 'data' },
      },
    });
    store.on('error', err => console.error('[session-store]', err.message));
    return store;
  } catch (err) {
    console.error('[session-store] usando MemoryStore:', err.message);
    return new session.MemoryStore();
  }
}

async function iniciar() {
  // 1. Testa o banco antes de registrar qualquer middleware
  await testarBancoDeDados();

  // 2. Sessão (usa MySQL se banco ok, senão MemoryStore temporário)
  const emProducao = process.env.NODE_ENV === 'production';
  app.use(session({
    name:              'aquatrip.sid',
    secret:            process.env.SESSION_SECRET || 'aquatrip_dev_secret',
    resave:            false,
    saveUninitialized: false,
    store:             criarSessionStore(),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure:   emProducao,          // HTTPS apenas em produção
      maxAge:   7 * 24 * 60 * 60 * 1000,  // 7 dias
    },
  }));

  // 3. Disponibiliza dbOnline e usuario para TODAS as views (única fonte de verdade)
  app.use((req, res, next) => {
    res.locals.dbOnline = dbOnline;
    res.locals.usuario  = req.session?.usuario ?? null;
    next();
  });

  // 4. Parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 5. Arquivos estáticos
  app.use(express.static(path.join(__dirname, 'app/public')));

  // 6. View engine
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'app/views'));

  // 7. Bloqueia rotas que precisam do banco quando ele está offline
  app.use((req, res, next) => {
    if (dbOnline) return next();

    const PUBLICAS = ['/', '/login', '/cadastro', '/contato', '/aquarios', '/expedicoes'];
    const ehEstatico = ['/img', '/css', '/js', '/uploads'].some(p => req.path.startsWith(p));
    if (PUBLICAS.includes(req.path) || ehEstatico) return next();

    return res.status(503).render('pages/db_offline');
  });

  // 8. Rotas
  app.use('/', require('./app/routes/router'));

  // 9. 404
  app.use((req, res) => {
    res.status(404).render('pages/erro', { codigo: 404, mensagem: 'Página não encontrada.' });
  });

  // 10. Erros gerais
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render('pages/erro', { codigo: 500, mensagem: 'Erro interno do servidor.' });
  });

  app.listen(port, () => {
    console.log(`✔  Servidor rodando em http://localhost:${port}`);
  });
}

iniciar();
