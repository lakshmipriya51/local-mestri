# Running Dukaan AI — Live Demo Guide

## Quick Start (3 terminals)

### Terminal 1 — Backend
```bash
cd dukaan-ai/backend
npm install
npm run dev
```
Server runs at `http://localhost:4000`. Verify with: `curl http://localhost:4000/api/shop/1`

### Terminal 2 — Web App
```bash
cd dukaan-ai/web
npm install
npm run dev
```
Opens at `http://localhost:5173`. Visit in your browser.

### Terminal 3 — Mobile App
```bash
cd dukaan-ai/mobile
npx expo install
npx expo start
```
Scan the QR code with Expo Go on your phone.

---

## First-Time Setup

### Backend
1. Copy `.env.example` to `.env`:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Add a free Groq API key to `backend/.env`:
   ```
   GROQ_API_KEY=gsk_your_key_here
   ```
   Sign up free at https://console.groq.com/ — no payment required.
   
   Without a key, the app runs in **mock mode** with demo captions and chat replies — still fully functional for demos.

### Mobile — Local Network IP
The mobile app needs your machine's local IP to reach the backend. When on a new network:

```bash
# Mac
ipconfig getifaddr en0

# Linux
hostname -I | awk '{print $1}'
```

Then edit `mobile/src/api.js` and replace the IP in:
```js
const BACKEND_URL = 'http://<YOUR_IP>:4000';
```

---

## Smoke Test (verify everything works)

```bash
# 1. Add an inventory item
curl -X POST http://localhost:4000/api/inventory \
  -H "Content-Type: application/json" \
  -d '{"name":"Alphonso Mangoes","description":"Fresh Ratnagiri mangoes","price":450,"quantity":20,"low_stock_threshold":5,"unit":"dozen","shop_id":1}'

# 2. Verify it shows up
curl "http://localhost:4000/api/inventory?shop_id=1"

# 3. Generate social media posts
curl -X POST http://localhost:4000/api/posts/generate \
  -H "Content-Type: application/json" \
  -d '{"note":"New mangoes arrived!","shop_id":1}'

# 4. Chat with shop assistant
curl -X POST http://localhost:4000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message":"Do you have mangoes?","shop_id":1}'
```

---

## Tech Stack
- **Backend:** Express.js, SQLite (better-sqlite3), Groq API — GPT-OSS 20B (free tier)
- **Web:** Vite, React 18, Tailwind CSS, React Router 6
- **Mobile:** Expo SDK 51, React Native, React Navigation

## Ports
| Service  | Port  |
|----------|-------|
| Backend  | 4000  |
| Web      | 5173  |
| Mobile   | Expo default (19000) |
