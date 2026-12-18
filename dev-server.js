// Servidor local simples para desenvolvimento (sem depender do Vercel CLI).
//
// Uso:
//   npm install
//   npm run dev
//   abra http://localhost:3000
//
// Serve a pasta public/ (a página do onboarding) e expõe POST
// /api/send-termo-email usando a mesma função serverless de api/send-termo-email.js
// (zero duplicação de lógica entre dev local e produção no Vercel).
//
// Variáveis de ambiente: crie um arquivo .env na raiz do projeto (não vai
// pro git) com AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET,
// MAIL_SENDER_UPN, MAIL_TO, MAIL_CC — ou exporte-as no shell antes de rodar.

const path = require('path');
const fs = require('fs');

// Carrega .env manualmente (sem dependência extra). Ignora se o arquivo
// não existir — nesse caso, as variáveis devem já estar no ambiente.
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const linhas = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const linha of linhas) {
    const l = linha.trim();
    if (!l || l.startsWith('#')) continue;
    const idx = l.indexOf('=');
    if (idx === -1) continue;
    const chave = l.slice(0, idx).trim();
    let valor = l.slice(idx + 1).trim();
    if ((valor.startsWith('"') && valor.endsWith('"')) || (valor.startsWith("'") && valor.endsWith("'"))) {
      valor = valor.slice(1, -1);
    }
    if (!(chave in process.env)) process.env[chave] = valor;
  }
}

const express = require('express');
const sendTermoEmail = require('./api/send-termo-email.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Reaproveita a mesma função (req, res) usada pelo Vercel — Express já
// entrega req/res compatíveis (req.body já vem parseado pelo express.json
// acima, igual o Vercel faz automaticamente para requisições JSON).
app.post('/api/send-termo-email', (req, res) => sendTermoEmail(req, res));

app.listen(PORT, () => {
  console.log(`Onboarding SSP/THS rodando em http://localhost:${PORT}`);
  if (!process.env.AZURE_TENANT_ID) {
    console.warn(
      '[aviso] Variáveis do Azure AD/Graph não encontradas (.env ausente ou incompleto).\n' +
      '        O envio do e-mail do Termo vai falhar, mas a etapa segue concluindo mesmo assim\n' +
      '        (comportamento esperado — ver finishWarningTermo em public/index.html).'
    );
  }
});
