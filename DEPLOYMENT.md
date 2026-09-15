# Deployment Guide for Local Mestri (Dukaan AI)

This guide covers step-by-step instructions to deploy the Backend, Web App, and Mobile App.

---

## Option 1: Free Cloud Deployment (Recommended)

### Step 1: Deploy Backend on Render (or Railway)
1. Push your repository to GitHub: `https://github.com/lakshmipriya51/local-mestri`
2. Go to [Render Dashboard](https://dashboard.render.com/) and click **New + > Web Service**.
3. Connect your GitHub repository.
4. Configure settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Under **Environment Variables**, add:
   - `GROQ_API_KEY`: Your Groq API key (`gsk_...` from [Groq Console](https://console.groq.com/))
   - `PORT`: `4000`
6. Click **Create Web Service**.
7. Once deployed, copy your backend URL (e.g., `https://local-mestri-backend.onrender.com`).

---

### Step 2: Deploy Web App on Vercel (or Netlify)
1. Go to [Vercel](https://vercel.com/) and click **Add New > Project**.
2. Import the `local-mestri` GitHub repository.
3. Configure project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `web`
4. Under **Environment Variables**, add:
   - `VITE_API_URL`: Your deployed backend URL from Step 1 (e.g. `https://local-mestri-backend.onrender.com`)
5. Click **Deploy**.
6. Your web application is now live with instant client-side routing support.

---

## Option 2: Render Blueprint (One-Click)
This repository includes a `render.yaml` blueprint.
1. In Render, select **Blueprints**.
2. Connect your repo and Render will automatically provision both the Backend and Web frontend.
3. Supply your `GROQ_API_KEY` when prompted.

---

## Option 3: Docker / Self-Hosted VPS
A multi-stage `Dockerfile` and `docker-compose.yml` are included that bundle both the frontend static build and the backend API into a single container.

### Run with Docker Compose:
```bash
# Set your Groq API key (optional, mock mode used if omitted)
export GROQ_API_KEY="gsk_your_key_here"

# Build and start container with persistent SQLite volume
docker compose up --build -d
```
The application will be accessible at `http://localhost:4000`.

---

## Option 4: Mobile App Deployment (Expo)

### 1. Configure Backend URL
Update `mobile/src/api.js` to point to your live backend:
```javascript
const BACKEND_URL = 'https://your-backend.onrender.com';
```

### 2. Build with Expo EAS
```bash
cd mobile
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android # or --platform ios
```
