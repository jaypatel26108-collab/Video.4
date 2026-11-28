# Leo Video Agent (Vercel + Veo)

Next.js app: upload a face photo, pick a cinematic scene, generate a video with Google Veo. No database, no third-party host besides Vercel and Google.

## Deploy
1. Push this folder to a GitHub repo (`.env` is git-ignored).
2. vercel.com → Add New Project → import the repo.
3. Environment Variables (Settings → Environment Variables):
   - `GEMINI_API_KEY` — from https://aistudio.google.com/apikey (paid tier needed for Veo API)
   - `APP_PASSWORD` — long password; the app refuses to run without it
   - `VEO_MODEL` — optional, default `veo-3.1-generate-preview` (try `veo-3.0-generate-001` on 404)
4. Deploy. Open the URL, enter the password, generate.

## Local
```bash
npm install
cp .env.example .env.local   # fill in
npm run dev
```

## Notes
- Each API call is short (start / poll / download), so Vercel time limits don't matter.
- The password stops strangers spending your Gemini credit. Never commit keys.
- Add scenes/styles in `lib/prompt.js`.
