// POST /api/login   { senha }  -> cria a sessão (cookie HttpOnly)
// DELETE /api/login            -> encerra a sessão
const crypto = require('crypto');
const { COOKIE, configOk, token } = require('./_lib');

const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!configOk(res)) return;
  const attrs = 'Path=/; HttpOnly; Secure; SameSite=Strict';

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', `${COOKIE}=; ${attrs}; Max-Age=0`);
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });

  const senha = (req.body && req.body.senha) || '';
  if (crypto.timingSafeEqual(hash(senha), hash(process.env.APP_PASSWORD))) {
    res.setHeader('Set-Cookie', `${COOKIE}=${token()}; ${attrs}; Max-Age=${30 * 24 * 3600}`);
    return res.status(200).json({ ok: true });
  }
  await new Promise((r) => setTimeout(r, 800)); // atrasa tentativas erradas
  res.status(401).json({ erro: 'Senha incorreta.' });
};
