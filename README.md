# Nosso Caixa

Painel financeiro do casal. Frontend em `index.html`, backend em funções serverless (`api/`) e dados em Postgres (Neon).

## Estrutura
- `index.html`: o painel (todas as telas e gráficos)
- `api/login.js`: entrada com a senha do casal (cookie de sessão)
- `api/dados.js`: lê e grava os dados no banco
- `api/_lib.js`: conexão com o banco e verificação da sessão
- `schema.sql`: tabela (a API também cria sozinha)

## Como publicar na Vercel
1. Suba esta pasta para um repositório no GitHub e importe o projeto na Vercel (ou rode `vercel` dentro da pasta).
2. No projeto da Vercel, abra **Storage**, crie um banco **Neon (Postgres)** e conecte ao projeto. Isso cria a variável `DATABASE_URL`.
3. Em **Settings → Environment Variables**, adicione:
   - `APP_PASSWORD`: a senha que vocês dois vão usar
   - `SESSION_SECRET`: texto aleatório longo (`openssl rand -hex 32`)
4. Faça um novo deploy. Ao abrir o site, digite a senha.

Se houver dados salvos no navegador de versões anteriores, eles são enviados ao banco no primeiro acesso, quando o banco ainda está vazio.

## Testar no computador
```
npm i -g vercel
npm install
vercel link && vercel env pull .env.local
vercel dev
```

## Como funciona
Os dados do casal ficam em uma linha da tabela `estado` (JSONB) com número de versão. Cada gravação confere a versão para um não sobrescrever a alteração do outro: se houver conflito, o painel recarrega a versão mais recente. A cada 30 segundos o painel verifica se o outro fez mudanças.
# projeto-financa
