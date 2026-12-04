# Booking backend

The booking and newsletter API is a separate Flask service in `backend/app.py`.
It connects directly to PostgreSQL using `DATABASE_URL`; no Supabase or Lovable
database functions are used.

| HTTP endpoint | Purpose |
| --- | --- |
| `GET /api/availability?date=YYYY-MM-DD` | Returns available seating slots and tables left |
| `POST /api/reservations` | Books a free table for a reservation |
| `POST /api/newsletter` | Normalises and stores a newsletter signup |
| `GET /api/health` | Checks API/database connectivity |

On startup, Flask creates the `customers`, `reservations`, and `booking_settings`
tables if they do not exist, and inserts the default booking settings row. The
PostgreSQL database itself must be created first. See `.env.example` for the
connection-string format and `README.md` for local startup steps.

Default booking settings:
- Slot length: 30 minutes
- Last seating: 60 minutes before closing
- Max party size online: 12
- Tables: 30
- Bookings open up to 90 days ahead
- Hours (America/New_York): Mon–Sat 5–11 PM, Sun 5–9 PM
