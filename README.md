# Command Server for Your Trading Bot

A tiny Node/Express server that hosts `commands.json` for your bot to poll.
- **GET /commands.json** -> returns latest commands `{ ts, commands }`
- **POST /set** (auth) -> set commands
- **POST /append** (auth) -> append one command
- **POST /pause** (auth) -> sets commands to ["PAUSE"]
- **POST /resume** (auth) -> sets commands to ["RESUME"]

Auth: send header `Authorization: Bearer <ADMIN_TOKEN>`

## One-click-ish deploy (fast & free)

### Option A — Render (recommended free tier)
1) Make a **free GitHub repo** (private is fine). Upload these files.
2) Go to **render.com** → New → **Web Service** → connect your repo.
3) When asked:
   - Runtime: **Node 18+**
   - Build command: `npm install`
   - Start command: `node server.js`
4) Add an **Environment Variable**:
   - Key: `ADMIN_TOKEN`
   - Value: any long random string (e.g., from password generator)
5) Deploy. You’ll get a URL like `https://your-app.onrender.com`

Your bot’s `.env` should set:
```
COMMANDS_URL=https://your-app.onrender.com/commands.json
```

### Option B — Railway (also free)
- Create a project → Deploy from GitHub repo with these files.
- Set `ADMIN_TOKEN` env var → Deploy.
- Use the generated domain + `/commands.json` in your bot.

### Option C — Replit (super fast)
- Create a new Node.js repl, paste these files.
- Set `ADMIN_TOKEN` in **Secrets**.
- Click **Run**. Use the provided web URL.

---

## How to send commands (from your PC)

Replace `YOUR_URL` and `YOUR_ADMIN_TOKEN` below.

### Set a full command list
```powershell
$epoch=[int](Get-Date -AsUTC -UFormat %s)
$body=@{ ts=$epoch; commands=@("BUY BTC/USD 150","FLATTEN ETH/USD") } | ConvertTo-Json
Invoke-RestMethod -Method POST -Uri "https://YOUR_URL/set" -Headers @{Authorization="Bearer YOUR_ADMIN_TOKEN"} -Body $body -ContentType "application/json"
```

### Append a single command
```powershell
$body=@{ cmd="PAUSE" } | ConvertTo-Json
Invoke-RestMethod -Method POST -Uri "https://YOUR_URL/append" -Headers @{Authorization="Bearer YOUR_ADMIN_TOKEN"} -Body $body -ContentType "application/json"
```

### Quick tests
- View: `https://YOUR_URL/commands.json`
- Pause: POST /pause (auth)
- Resume: POST /resume (auth)

This is **stateless** in memory; for persistence, switch to a free Redis/SQLite and I can upgrade it.
