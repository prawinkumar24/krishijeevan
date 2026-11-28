# KrishiJeevan – AI Powered Crop Recommendation System

Mini project. Web app combining AI crop recommendations, live weather,
camera/gallery crop analysis, a plant disease library, government schemes and farm services.

## Run it (Windows CMD)

Requires **Node.js 18 or newer** (check with `node -v`).

```cmd
cd krishijeevan\server
copy .env.example .env
notepad .env
npm install
npm start
```

In `.env`, paste your keys:
- `GEMINI_API_KEY` (free) from https://aistudio.google.com/apikey
- `WEATHER_API_KEY` from https://openweathermap.org/api (free tier; a new key can take a short while to activate)

Then open **http://localhost:3000** in your browser. The server also serves the frontend,
so use this address (not by double-clicking index.html) or the API calls will not work.

## Structure

```
index.html            Home
HTML/                 One page per module
STYLES/               global, components, responsive CSS
SCRIPTS/              main.js (navbar/helpers), api.js (backend calls), one script per page
DATA/                 diseases, schemes, products, labour (JSON)
IMAGES/               logos and photos (add your own)
server/               Express backend: holds API keys, proxies Gemini + Weather API
```

## Notes
- API keys live only in `server/.env` and are never sent to the browser. Never commit `.env`.
- The camera needs `localhost` or HTTPS; `http://localhost:3000` works.
- Products and labour data are sample listings; replace with real data as needed.
- AI output is guidance, not a confirmed diagnosis. Consult the local KVK / agriculture officer.
