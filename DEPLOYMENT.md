# Deployment

The repository is configured for separate Vercel deployments of the frontend and API.

## Frontend

Create a Vercel project with the repository's `client` directory as its Root Directory. Vite's production build command is `npm run build`, with `dist` as the output directory.

Set this environment variable for every Vercel environment:

- `VITE_API_URL`: the public origin of the API deployment, without a trailing slash (for example, `https://your-api.vercel.app`).

Vite embeds this value at build time, so redeploy after changing it.

## API

Create a second Vercel project with `server` as its Root Directory. Configure these environment variables:

- `MONGO_URI`: the MongoDB connection string.
- `JWT_SECRET`: a strong, private signing secret.
- `CORS_ORIGINS`: comma-separated allowed frontend origins, including the production frontend URL (for example, `https://your-app.vercel.app`).
- `GEMINI_API_KEY`: optional; without it, AI summaries use the built-in fallback and the study assistant is unavailable.

Never commit `.env` files or put server secrets in frontend variables. Only variables prefixed with `VITE_` are intended for the browser.

## Local development

Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET`. Then run `npm run dev` in `server` and `npm run dev` in `client` in separate terminals. The client defaults to the local API at `http://localhost:3000`.

Before deploying, run the client tests, lint, and production build from `client`, and run `node --check server.js` from `server`.
