# ProjectHub — Frontend

Next.js client for the internal project management system with real-time Kanban boards.

## Stack

- Next.js 14 (App Router)
- Redux Toolkit (state management)
- React Redux
- Socket.IO client
- react-toastify

## Setup

```bash
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_SOCKET_URL

npm install
npm run dev
```

App runs at `http://localhost:3000`

## Environment

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API base (e.g. `http://localhost:5000/api`) |
| `NEXT_PUBLIC_SOCKET_URL` | Socket server (e.g. `http://localhost:5000`) |

## Deploy on Netlify

1. Import the GitHub repo
2. Build command: `npm run build` (auto from `netlify.toml`)
3. Do **not** set a custom publish directory — the Next.js plugin handles it
4. Environment variables:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api
   NEXT_PUBLIC_SOCKET_URL=https://your-backend.onrender.com
   ```
5. Redeploy after adding env vars

## License

Private — internal use.
