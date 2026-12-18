// GET /api/dados -> { dados, versao }
// PUT /api/dados { dados, versao } -> grava se "versao" for a mais recente (senão 409)
const { db, init, auth } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!auth(req, res)) return;
  try {
    await init();
    const sql = db();

    if (req.method === 'GET') {
      const r = await sql`select dados, versao from estado where id = 'casal'`;
      return res.status(200).json(r.length ? { dados: r[0].dados, versao: r[0].versao } : { dados: null, versao: 0 });
    }

    if (req.method === 'PUT') {
      const { dados, versao } = req.body || {};
      if (!dados || typeof dados !== 'object' || !Number.isInteger(versao)) {
        return res.status(400).json({ erro: 'Dados inválidos' });
      }
      const json = JSON.stringify(dados);
      const r = versao === 0
        ? await sql`insert into estado (id, dados, versao) values ('casal', ${json}::jsonb, 1)
                    on conflict (id) do nothing returning versao`
        : await sql`update estado set dados = ${json}::jsonb, versao = versao + 1, atualizado_em = now()
                    where id = 'casal' and versao = ${versao} returning versao`;
      if (r.length) return res.status(200).json({ versao: r[0].versao });

      const atual = await sql`select dados, versao from estado where id = 'casal'`;
      return res.status(409).json({ erro: 'Conflito', dados: atual.length ? atual[0].dados : null, versao: atual.length ? atual[0].versao : 0 });
    }

    res.setHeader('Allow', 'GET, PUT');
    res.status(405).json({ erro: 'Método não permitido' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro no servidor' });
  }
};
