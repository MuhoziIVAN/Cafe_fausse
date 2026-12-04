## Project rules

- Restaurant content lives in `src/lib/cafe-data.ts`; pages read from it.
- Header/footer live in `src/components/SiteLayout.tsx`, wrapped around Outlet in `__root`.
- Menu page colour themes are CSS tokens on `.menu-scene[data-menu-theme]` in `src/styles.css`.
- Booking and newsletter persistence is implemented by the Flask API in `backend/app.py`; PostgreSQL tables are created by its SQLAlchemy models.
