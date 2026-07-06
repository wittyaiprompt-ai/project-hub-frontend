# ProjectHub — Frontend

Next.js client for the internal project management system with real-time Kanban boards.

## Live App

**https://regal-mermaid-148817.netlify.app**

| Service | URL |
|---------|-----|
| App | [regal-mermaid-148817.netlify.app](https://regal-mermaid-148817.netlify.app) |
| Backend API | [project-hub-backend-q5me.onrender.com/api](https://project-hub-backend-q5me.onrender.com/api) |
| GitHub | [project-hub-frontend](https://github.com/wittyaiprompt-ai/project-hub-frontend) |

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

Production values:

```
NEXT_PUBLIC_API_URL=https://project-hub-backend-q5me.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://project-hub-backend-q5me.onrender.com
```

## Deploy on Netlify

1. Import the GitHub repo: https://github.com/wittyaiprompt-ai/project-hub-frontend
2. Build command: `npm run build` (auto from `netlify.toml`)
3. Do **not** set a custom publish directory — the Next.js plugin handles it
4. Environment variables:
   ```
   NEXT_PUBLIC_API_URL=https://project-hub-backend-q5me.onrender.com/api
   NEXT_PUBLIC_SOCKET_URL=https://project-hub-backend-q5me.onrender.com
   ```
5. Redeploy after adding env vars

## Backend repo

[project-hub-backend](https://github.com/wittyaiprompt-ai/project-hub-backend)

## License

Private — internal use.
