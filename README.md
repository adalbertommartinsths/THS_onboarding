# Onboarding SSP/THS

Página de onboarding (trilha de conhecimento) para colaboradores(as) da
THS Tecnologia alocados na SSP-SP, publicada como app Node.js simples para
deploy no Vercel.

## Estrutura

```
ths-onboarding/
├── public/
│   └── index.html        ← a página inteira (HTML/CSS/JS em um arquivo só)
├── api/
│   └── send-termo-email.js  ← função serverless: envia o e-mail de confirmação
│                                do Termo de Confidencialidade via Microsoft Graph
├── dev-server.js          ← servidor local p/ testar tudo sem precisar do Vercel
├── vercel.json
├── package.json
└── .env.example           ← copie para .env e preencha para testar o envio de e-mail
```

## Rodando localmente

```bash
npm install
cp .env.example .env   # preencha com as credenciais do Azure AD (veja abaixo)
npm run dev
```

Abra http://localhost:3000. Sem as credenciais configuradas, a página
funciona normalmente — só o envio do e-mail de confirmação do Termo de
Confidencialidade falha (de forma não bloqueante: a etapa é concluída
mesmo assim, só avisando que o e-mail não foi enviado).

## Deploy no Vercel

1. Suba esta pasta para um repositório Git (GitHub/GitLab/Bitbucket) ou
   rode `vercel` diretamente pela CLI a partir desta pasta.
2. No painel do projeto no Vercel, em **Settings → Environment Variables**,
   configure:
   - `AZURE_TENANT_ID`
   - `AZURE_CLIENT_ID`
   - `AZURE_CLIENT_SECRET`
   - `MAIL_SENDER_UPN`
   - `MAIL_TO` (opcional)
   - `MAIL_CC` (opcional)
3. Deploy. O Vercel detecta `public/` como site estático e `api/` como
   função serverless automaticamente.

## Configurando o envio de e-mail (Microsoft Graph)

O envio usa o fluxo OAuth2 *client credentials* (aplicação, sem login de
usuário), chamando `POST /users/{MAIL_SENDER_UPN}/sendMail` da Microsoft
Graph. Passos no [Azure Portal](https://portal.azure.com) (Entra ID):

1. **Registrar um aplicativo**: Entra ID → App registrations → New registration.
2. **Gerar um client secret**: dentro do app → Certificates & secrets → New
   client secret. Copie o valor (só aparece uma vez) em `AZURE_CLIENT_SECRET`.
3. **Conceder permissão de API**: API permissions → Add a permission →
   Microsoft Graph → **Application permissions** → `Mail.Send`. Depois,
   clique em **Grant admin consent** (precisa de um admin do tenant).
4. **IDs**: `AZURE_TENANT_ID` e `AZURE_CLIENT_ID` aparecem na página
   "Overview" do app registrado (Directory/tenant ID e Application/client ID).
5. **Caixa remetente**: `MAIL_SENDER_UPN` é o e-mail/UPN de uma caixa real
   no tenant (ex.: `onboarding@ths.inf.br`) — é dela que o e-mail sai.

Sem essas variáveis configuradas, o endpoint responde com erro e o
front-end mostra o aviso "termo assinado, mas e-mail não enviado" — a
conclusão da etapa não é bloqueada por isso.

## Editando o conteúdo da trilha

Todo o conteúdo (textos, organograma, etapas) está em `public/index.html`,
em um único arquivo HTML/CSS/JS autocontido. Procure pelo objeto `ETAPAS`
no `<script>` para editar o corpo de cada etapa, ou pelas classes
`.of-node` / `.of-member` para editar os organogramas.
