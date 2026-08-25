# Local Mestri — AI-Powered Shop Management

> AI Builders Hackathon submission — an AI-powered assistant for Indian small shops (dukaans) that handles inventory, generates social media posts, and provides a customer-facing chatbot.

## Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Express.js, SQLite (better-sqlite3), Groq API (GPT-OSS 20B, free tier) |
| Web | Vite, React 18, Tailwind CSS, React Router 6 |
| Mobile | Expo SDK 51, React Native, React Navigation |

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env — add your Groq API key (see below)
npm run dev
```
Server runs at `http://localhost:4000`.

### 2. Web App
```bash
cd web
npm install
npm run dev
```
Opens at `http://localhost:5173`.

### 3. Mobile App
```bash
cd mobile
npx expo install
npx expo start
```
Scan the QR code with Expo Go on your phone.

## API Key Setup (Free)

Each person running this project needs their own Groq API key:

1. Go to https://console.groq.com/ and sign up (free, no credit card)
2. Create an API key (starts with `gsk_...`)
3. Paste it into `backend/.env`:
   ```
   GROQ_API_KEY=gsk_your_key_here
   PORT=4000
   ```

Without a key, the app runs in **mock mode** with demo AI responses — still fully functional for demos.

## Mobile — Local Network IP

The mobile app needs your machine's local IP to reach the backend. When on a new network:

```bash
# Mac
ipconfig getifaddr en0

# Linux
hostname -I | awk '{print $1}'
```

Edit `mobile/src/api.js` and update the IP:
```js
const BACKEND_URL = 'http://<YOUR_IP>:4000';
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/shop/:id` | Get shop details |
| PUT | `/api/shop/:id` | Update shop settings |
| GET | `/api/inventory?shop_id=1` | List inventory items |
| POST | `/api/inventory` | Add inventory item |
| PUT | `/api/inventory/:id` | Update inventory item |
| DELETE | `/api/inventory/:id` | Delete inventory item |
| POST | `/api/posts/generate` | Generate 3 social media captions |
| POST | `/api/chat/message` | Chat with AI shop assistant |
| GET | `/api/chat/history?shop_id=1` | Get chat history |

## Project Structure

```
dukaan-ai/
├── backend/          Express + SQLite + Groq API
│   └── src/
│       ├── index.js  Routes and server setup
│       ├── db.js     SQLite schema and seed
│       └── ai.js     Groq API integration (with mock fallback)
├── web/              Vite + React + Tailwind
│   └── src/
│       ├── App.jsx         Routes and navigation
│       ├── api.js          Fetch wrapper for all endpoints
│       ├── pages/          Dashboard, PostGenerator, OwnerChat, CustomerChat, Settings
│       └── components/     Toast notifications
└── mobile/           Expo + React Native
    ├── App.js              Bottom tab navigator
    └── src/
        ├── api.js          Fetch wrapper (uses local IP)
        └── screens/        Inventory, PostGenerator, ChatHistory
```
