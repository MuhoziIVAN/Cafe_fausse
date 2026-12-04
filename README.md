# Warm Mug Gathering

A café website built with React, TanStack Start, and Vite. Its reservation and
newsletter features use a separate Flask API connected directly to PostgreSQL.
Website images are bundled locally under `public/__l5e/assets-v1`, so they no
longer depend on Lovable's asset host.

## Local development

Requirements: Node.js/npm, Python 3.11+, and a PostgreSQL server. Create an empty
database in PostgreSQL (for example, `warm_mug_gathering`). The Flask API creates
the application tables and default booking settings automatically at startup.

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL
   connection string. Do not commit `.env`.
2. Install and start Flask from the project root:

   ```sh
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r backend/requirements.txt
   python -m flask --app backend.app run --debug --port 5000
   ```

3. In a second terminal, install and start the frontend:

   ```sh
   npm install
   npm run dev
   ```

Vite proxies local `/api` requests to Flask on port 5000. For deployment, host
the Flask API and frontend separately, set `VITE_API_URL` to the Flask API origin
when building the frontend, and configure `CORS_ORIGINS` on Flask to include the
frontend's origin.

See [BOOKING.md](./BOOKING.md) for the API endpoints and default booking rules.
