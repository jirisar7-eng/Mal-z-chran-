# Nasazení backendu 1.17.0 na VPS tatovacesta

> Nasazení dělá Jiří sám z Termuxu. Tento návod je jen příprava — nic
> z něj se nespouští automaticky. Základní postup (preflight, Caddy,
> Docker, záloha, rollback) je v `DEPLOY.md` a platí beze změny;
> tady je jen to, co se v 1.17.0 mění a co je potřeba před nasazením
> zaregistrovat a nastavit.

## Co je nového v 1.17.0

- Serverová cesta AI: nově Cloudflare Workers AI (model @cf/openai/gpt-oss-20b, náhradní @cf/meta/llama-3.1-8b-instruct-fp8; env `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN`) a NVIDIA NIM (model nvidia/nemotron-3.5-lightning-30b-a3b; env `NVIDIA_API_KEY`, volitelně `NVIDIA_MODEL`). Groq a Cloudflare zůstávají primární (netrénují); Gemini, NVIDIA a OpenRouter na serveru jen se souhlasem rodiče a s varováním v nastavení — můžou trénovat na datech, nebo to není ověřené.
- Nový soubor: `test-ai170.mjs` (Cloudflare + NVIDIA přes stub, souhlas jako brána). `Dockerfile` kopíruje i `test-ai170.mjs`.

## Co je nového v 1.16.0

- Účty rodičů: registrace/přihlášení e-mail + heslo (hash scrypt),
  session token (30 dnů), souhlas zákonného zástupce, výmaz účtu
  a dat ze serveru, reset hesla (požadavek se zapíše; odeslání
  e-mailem zatím neběží — není SMTP).
- Serverová cesta AI: `POST /api/ai/chat` — server volá poskytovatele
  svým klíčem z env (Groq / Cloudflare / NVIDIA / OpenRouter / Gemini) nebo přes připojený
  ChatGPT účet rodiče. Server payload znovu rediguje a odpověď znovu
  validuje. Rate limit 20 hovorů/min na uživatele.
- Sign in with ChatGPT (SIWC): `GET /api/oauth/chatgpt/authorize`,
  `GET /api/oauth/chatgpt/callback`, `POST /api/oauth/chatgpt/refresh`,
  `POST /api/oauth/chatgpt/disconnect`, `GET /api/oauth/chatgpt/status`.
- Nové soubory: `server/auth.mjs`, `server/aiServer.mjs`,
  `server/chatgpt.mjs`, `test-ai160.mjs`. `Dockerfile` je upravený
  (kopíruje i `server/` a `test-ai160.mjs`).

## 1. Co zaregistrovat před nasazením (Jiří)

### Serverové klíče AI (aspoň jeden, jinak serverová cesta neběží)

- **Groq** (doporučeno jako první): účet na
  `https://console.groq.com/keys` → „Create API Key" → klíč `gsk_…`
  → do `.env` jako `GROQ_API_KEY`. Free tier, bez platební metody.
- **Cloudflare** (doporučeno jako druhý, netrénuje): účet na
  `https://dash.cloudflare.com/` → Account ID (vpravo dole) →
  `CLOUDFLARE_ACCOUNT_ID`; API token (profil → API Tokens) →
  `CLOUDFLARE_API_TOKEN`. Free tier, bez platební metody.
- **OpenRouter** (volitelně): účet na `https://openrouter.ai/keys` →
  „Create API Key" → klíč `sk-or-…` → `OPENROUTER_API_KEY`.
- **Gemini** (volitelně, jen se souhlasem — free tier může trénovat): klíč z Google AI Studia
  (`https://aistudio.google.com/apikey`) → `GEMINI_API_KEY`.
- **NVIDIA** (volitelně, jen se souhlasem — trénuje, jen prototypování): klíč `nvapi-…`
  z `https://build.nvidia.com/` → `NVIDIA_API_KEY`.

Klíče nikdy do chatu, Notionu ani Gitu — jen do `.env` na VPS.

### ChatGPT účet (SIWC) — POZOR, omezení

Oficiální open-source postup (ověřeno z
`developers.openai.com/siwc/quickstart` a
`/siwc/token-sharing-open-source/sign-in` 10. 12. 2026) počítá
s **loopback callbackem na 127.0.0.1** (místní nástroj), ne
s hostovaným callbackem na veřejné doméně. **Hostovaná/komerční
cesta je u OpenAI zatím jen v limited trial** a vyžaduje schválení
OpenAI (interest form na stránce quickstartu). Kód v 1.16.0 hostovaný
callback implementuje (`redirect_uri` z env `CHATGPT_REDIRECT_URI`),
ale **dokud OpenAI hostovaný redirect pro tuto aplikaci nepotvrdí,
připojení ChatGPT účtu nemusí fungovat** — aplikace to říká poctivě
v nápovědě i v podmínkách a serverová cesta přes Groq/OpenRouter/
Gemini funguje bez ChatGPT.

Co nastavit, když schválení přijde (názvy env, bez hodnot):

- `CHATGPT_REDIRECT_URI` — přesná callback adresa, např.
  `https://zachranar.tatovacesta.cz/api/oauth/chatgpt/callback`
  (musí souhlasit s tím, co je registrované u OpenAI, včetně cesty).
- `CHATGPT_TOKEN_KEY` — 64 hex znaků (`openssl rand -hex 32`) pro
  šifrování ChatGPT tokenů v databázi (AES-256-GCM). Bez něj se
  tokeny ukládají jako text v lokální DB (nikdy v Gitu).
- `CHATGPT_MODEL` (nepovinné) — model pro Responses API; prázdné =
  první model z katalogu připojeného účtu (`GET /v1/models`).

Oficiální parametry flow (pro kontrolu): authorize
`https://auth.openai.com/api/accounts/authorize`, token
`https://auth.openai.com/api/accounts/oauth/token`, scope
`openid profile email offline_access resource.invoke
chatgpt.tokens.use.direct`, resource `https://api.openai.com/v1`,
první registrace `client_id=dynamic_agent_client` +
`agent_name_hint=Malý záchranář`, inference
`POST https://api.openai.com/v1/responses` s `store:false`
a `stream:true`, jen Plus/Pro.

## 2. Env proměnné (jen názvy — hodnoty jen do `.env` na VPS)

```sh
# Serverové klíče AI (aspoň jeden):
GROQ_API_KEY=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
NVIDIA_API_KEY=
OPENROUTER_API_KEY=
GEMINI_API_KEY=
# ChatGPT (SIWC), viz kapitola 1:
CHATGPT_REDIRECT_URI=https://zachranar.tatovacesta.cz/api/oauth/chatgpt/callback
CHATGPT_TOKEN_KEY=
# CHATGPT_MODEL=
```

Stávající `ADMIN_TOKEN`, `PORT`, `HOST`, `DATA_DIR`, `APK_URL`
zůstávají. Vzor je v `.env.example` (jen názvy, žádné hodnoty).

## 3. Nasazení (read-only preflight, host guard, Caddy snapshot)

Postup je stejný jako v `DEPLOY.md` kapitoly 1–3, jen s verzí 1.17.0:

```sh
ssh uadmin@tatovacesta
# Host guard — každý krok jen na správném serveru:
test "$(hostname -s)" = "tatovacesta" || echo "ŠPATNÝ SERVER, STOP"

cd /home/uadmin/maly-zachranar
git pull
cd backend
# Nové soubory 1.17.0 musí být v repozitáři (server/ + test-ai170.mjs):
ls server/ test-ai170.mjs
# .env: doplnit GROQ_API_KEY (aspoň jeden klíč) a případně CHATGPT_*:
cp .env.example .env   # jen když .env ještě neexistuje; jinak jen doplnit
nano .env

# Testy před buildem (bez klíčů ven — Groq je stub):
npm install --omit=dev
npm test   # test-api + test-retention + test-ai160 + test-ai170 (počty vypíše runner)

# Docker obraz a kontejner (stejná síť jako Caddy a web):
docker build -t zachranar-api:1.17.0 .
docker stop zachranar-api && docker rm zachranar-api
docker run -d --name zachranar-api --restart unless-stopped \
  --network <sit-caddy-a-webu> \
  -v /home/uadmin/maly-zachranar/backend/data:/data \
  --env-file /home/uadmin/maly-zachranar/backend/.env \
  zachranar-api:1.17.0
docker logs zachranar-api
docker exec zachranar-api wget -qO- http://127.0.0.1:3001/api/health   # {"ok":true}
```

Caddy se v 1.17.0 **nemění** — cesta `/api/*` už na backend míří
od 1.15.4 (`reverse_proxy /api/* zachranar-api:3001`). Kdyby se
Caddyfile přesto měnilo: snapshot před změnou, pak
`caddy validate` a kontrolovaný `caddy reload` (viz DEPLOY.md
kapitola 3 — nikdy přes nano, dokud se Caddy plánovaně nerestartuje).

## 4. Smoke test po nasazení

```sh
curl -s https://zachranar.tatovacesta.cz/api/health          # {"ok":true}
curl -s https://zachranar.tatovacesta.cz/api/version         # version 1.17.0, versionCode 15
curl -s https://zachranar.tatovacesta.cz/api/stats/summary   # staré endpointy pořád běží
curl -s https://zachranar.tatovacesta.cz/ | head -5          # web pořád běží
# /api/ai/chat bez přihlášení musí vrátit 401 (ne 500):
curl -s -X POST https://zachranar.tatovacesta.cz/api/ai/chat \
  -H 'content-type: application/json' \
  -d '{"provider":"groq","systemPrompt":"Jsi dispečer.","history":[]}'
# /api/oauth/chatgpt/authorize bez přihlášení taky 401:
curl -s https://zachranar.tatovacesta.cz/api/oauth/chatgpt/authorize
```

Živý hovor přes server (s účtem a souhlasem) ověří až rodič
v aplikaci — v nastavení AI: založit účet, udělit souhlas, zapnout
serverového dispečera. Bez serverového klíče v `.env` serverová
cesta vrátí 502 a aplikace tiše spadne na přímou cestu nebo
předpřipraveného dispečera.

## 5. Rollback

```sh
test "$(hostname -s)" = "tatovacesta" || echo "ŠPATNÝ SERVER, STOP"
cd /home/uadmin/maly-zachranar/backend
docker stop zachranar-api && docker rm zachranar-api
docker run -d --name zachranar-api --restart unless-stopped \
  --network <sit-caddy-a-webu> \
  -v /home/uadmin/maly-zachranar/backend/data:/data \
  --env-file /home/uadmin/maly-zachranar/backend/.env \
  zachranar-api:1.16.0
curl -s https://zachranar.tatovacesta.cz/api/health
```

Databáze je zpětně kompatibilní (1.16.0 jen přidává tabulky
`users`, `sessions`, `consents`, `reset_tokens`, `oauth_states`,
`chatgpt_tokens`, `meta`) — rollback obrazu 1.16.0 data nepoškodí,
nové tabulky jen zůstanou nevyužité. Záloha před nasazením je
pořád `node scripts/backup.mjs` (VACUUM INTO, viz DEPLOY.md
kapitola 5) — nikdy prostá kopie .db souboru.

## 6. Co se v 1.17.0 neověřilo živě na VPS

- Živý hovor přes serverový klíč Groq/Cloudflare/NVIDIA/OpenRouter/Gemini na VPS:
  ověří se až po nasazení podle kapitoly 4.
- Sign in with ChatGPT s reálným účtem: neproběhl (není účet ani
  schválení OpenAI pro hostovaný redirect) — cesta je připravená,
  ne ověřená v produkci.
- Reset hesla e-mailem neběží (není SMTP) — požadavek se jen uloží.
