# Shubh's Explorer (Next.js + Vercel)

Netflix-style travel discovery for flights + stays with a Skyscanner server proxy.

## Quick start (local)
```bash
npm install
cp .env.example .env.local
# edit .env.local with your RapidAPI keys/host/url
npm run dev
```

## Environment (server-side only)
```
SKY_RAPIDAPI_KEY=YOUR_RAPIDAPI_KEY
SKY_RAPIDAPI_HOST=skyscanner80.p.rapidapi.com
SKY_API_URL=https://skyscanner80.p.rapidapi.com/api/v1/flights/search
```

## Deploy on Vercel
1. Push this folder to a GitHub repo.
2. Import the repo in Vercel → add the 3 env vars above.
3. Deploy. API routes:
    - `/api/flights/search` (Skyscanner proxy via RapidAPI)
    - `/api/stays/search` (mock data; replace with providers later)

## Notes
- The client never touches `process.env`. It only calls your server routes.
- Replace the mock `/api/stays/search` with real providers when you're ready.
