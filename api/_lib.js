// Funções compartilhadas pela API (arquivos com "_" não viram rota na Vercel)
const crypto = require('crypto');

const COOKIE = 'caixa_sess';
let _sql, _ready;

function db() {
  if (!_sql) {
    const { neon } = require('@neondatabase/serverless');
    _sql = neon(process.env.DATABASE_URL || process.env.POSTGRES_URL);
  }
  return _sql;
}

async function init() {
  if (!_ready) {
    _ready = db()`create table if not exists estado (
      id text primary key,
      dados jsonb not null,
      versao integer not null default 1,
      atualizado_em timestamptz not null default now()
    )`.catch((e) => { _ready = null; throw e; });
  }
  return _ready;
}

function configOk(res) {
  const falta = ['APP_PASSWORD', 'SESSION_SECRET'].filter((k) => !process.env[k]);
  if (!(process.env.DATABASE_URL || process.env.POSTGRES_URL)) falta.push('DATABASE_URL');
  if (falta.length) {
    res.status(500).json({ erro: 'Variáveis de ambiente ausentes: ' + falta.join(', ') });
    return false;
  }
  return true;
}

const sign = (v) => crypto.createHmac('sha256', process.env.SESSION_SECRET).update(v).digest('hex');

function token() {
  const exp = String(Date.now() + 30 * 24 * 3600 * 1000);
  return exp + '.' + sign(exp);
}

function valido(tok) {
  if (!tok) return false;
  const [exp, sig] = tok.split('.');
  if (!exp || !sig) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b) && Date.now() < Number(exp);
}

function auth(req, res) {
  if (!configOk(res)) return false;
  const c = (req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(COOKIE + '='));
  if (!valido(c && c.slice(COOKIE.length + 1))) {
    res.status(401).json({ erro: 'Não autorizado' });
    return false;
  }
  return true;
}

module.exports = { COOKIE, db, init, configOk, token, auth };
