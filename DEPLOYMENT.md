# Qubis Deployment Guide — Last Updated: 2026-03-31

---

## ✅ CURRENT STATUS (as of Mar 31, 2026)

### Backend — LIVE (temporary ngrok)
- **URL:** `https://uninfluenced-ariyah-invalidly.ngrok-free.dev`
- **Status:** Running locally on Mac mini, ngrok tunnel active
- **Endpoints:**
  - `GET /health` → `{"status":"ok"}`
  - `GET /count` → `{"count":2850}`
  - `POST /subscribe` → `{"message":"...","count":N}`
- **⚠️ NOTE:** ngrok free URL changes on restart. This is TEMPORARY.
- **ACTION NEEDED:** Deploy to Railway for permanent URL (see below)

### Landing Page — Pushed to GitHub
- **Repo:** `https://github.com/indrabruins/qubis-landing`
- **File:** `index.html` (updated with ngrok backend URL)
- **⚠️ ACTION NEEDED:** Enable GitHub Pages in repo Settings → Pages → Source: main branch, root folder

### Landing Page Backend Repo — Pushed to GitHub
- **Repo:** `https://github.com/indrabruins/qubis-backend`
- **Files:** `waitlist_backend.py`, `requirements.txt`, `index.html`, `waitlist.db`
- **Status:** Ready for Railway deployment

---

## 🚀 PERMANENT DEPLOYMENT STEPS

### Step 1: Enable GitHub Pages (5 minutes — INDRA ACTION)

1. Go to: `https://github.com/indrabruins/qubis-landing/settings/pages`
2. Under "Build and deployment":
   - Source: **Deploy from a branch**
   - Branch: **main**, folder: **/ (root)**
3. Click **Save**
4. Wait 2-3 minutes → landing page will be live at: `https://indrabruins.github.io/qubis-landing`

### Step 2: Deploy Backend to Railway (10 minutes — INDRA ACTION)

1. Go to `https://railway.app` → Sign up/Login
2. Go to Account Settings → API Keys → Create new API key
3. Copy the token
4. Send it to Kit (me) — I'll run the deployment

Or do it yourself:
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login (opens browser)
railway login

# Init project
cd ~/work/qubis/prelaunch
railway init
railway up
railway domain  # ← gives you the permanent URL

# Set environment variable
railway variables set WAITLIST_API_KEY=your-secret-key
railway variables set APP_URL=https://your-app.railway.app
```

5. Once Railway URL is confirmed, update the landing page:
   - Edit `https://github.com/indrabruins/qubis-landing/edit/main/index.html`
   - Replace `https://uninfluenced-ariyah-invalidly.ngrok-free.dev` with your Railway URL
   - Commit → GitHub Pages auto-updates in ~2 minutes

---

## 📁 FILE LOCATIONS

| File | Path |
|------|------|
| Landing page | `~/work/qubis/prelaunch/index.html` |
| Backend | `~/work/qubis/prelaunch/waitlist_backend.py` |
| Requirements | `~/work/qubis/prelaunch/requirements.txt` |
| Tools (1RM calc etc) | `~/work/qubis/tools/` |
| Blog posts | `~/work/qubis/blog/` |
| Backend GitHub | `github.com/indrabruins/qubis-backend` |
| Landing GitHub | `github.com/indrabruins/qubis-landing` |

---

## 🔑 API ENDPOINTS (after Railway deployment)

```
Backend URL: https://your-app.railway.app

POST /subscribe
  Body: {"email": "test@example.com", "source": "landing-page"}
  Returns: {"message": "You're on the list!", "count": N}

GET /count
  Returns: {"count": N}

GET /export
  Headers: Authorization: Bearer YOUR_API_KEY
  Returns: CSV file

GET /stats
  Headers: Authorization: Bearer YOUR_API_KEY
  Returns: JSON with total, confirmed, pending stats
```

---

## 📋 UPDATED BIO LINKS (after deployment)

When everything is live, update:
- **Instagram bio:** `qubis.co` → link to your GitHub Pages URL or custom domain
- **TikTok bio:** same
- **Linktree:** add Qubis waitlist link

### Custom Domain (optional)
Point `qubis.co` CNAME to `indrabruins.github.io` (GitHub Pages)
Or add Railway domain as A record / CNAME.

---

## 🔄 KEEPING THE BACKEND RUNNING

The Flask backend is currently running as a foreground process.
For permanent hosting, Railway is the recommended platform.

To run locally as a persistent background service on Mac:
```bash
cd ~/work/qubis/prelaunch
nohup python3 waitlist_backend.py > ~/logs/qubis-backend.log 2>&1 &
echo $! > ~/.qubis-backend.pid
```

Or use launchd (like the other services on this machine).
