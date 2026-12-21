# Africa's Bet — Deshboad (Admin Panel)

Production-ready Next.js (JSX) admin dashboard for managing **Countries**, **Game Providers**, and **Games**.

## Running Locally

1. Start the API server (`FrontEnd` on port `3000`, or any custom backend):
   ```bash
   cd ../FrontEnd
   npm run dev
   ```
2. Install & start `Deshboad` on port `3001`:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:3001`.

## Connecting a Future Backend

Set `NEXT_PUBLIC_API_URL` in `.env.local` to your backend base URL (e.g. `https://api.africasbet.com`).
All API endpoints and auth hooks are centralized in:
- `config/api.config.js`
- `services/httpClient.js`
- `services/countriesService.js`, `services/providersService.js`, `services/gamesService.js`
