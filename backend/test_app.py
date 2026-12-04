import unittest
from datetime import date, timedelta

from sqlalchemy import inspect

from backend.app import BookingSettings, create_app, db


class FlaskApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.app = create_app(
            {"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite://"}
        )
        self.client = self.app.test_client()

    def tearDown(self) -> None:
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def test_tables_and_default_booking_settings_are_created(self) -> None:
        with self.app.app_context():
            tables = set(inspect(db.engine).get_table_names())
            settings = db.session.get(BookingSettings, 1)

        self.assertTrue({"customers", "reservations", "booking_settings"} <= tables)
        self.assertIsNotNone(settings)
        self.assertEqual(settings.table_count, 30)

    def test_availability_returns_opening_slots(self) -> None:
        future_monday = date.today() + timedelta(days=(7 - date.today().weekday()) % 7 + 7)
        response = self.client.get(f"/api/availability?date={future_monday.isoformat()}")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["slots"][0]["slot"], "17:00")
        self.assertEqual(response.json["slots"][0]["tablesLeft"], 30)

    def test_invalid_date_is_rejected(self) -> None:
        response = self.client.get("/api/availability?date=not-a-date")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json["error"], "Choose a valid date.")

    def test_reservation_and_newsletter_write_to_postgres_shaped_tables(self) -> None:
        future_monday = date.today() + timedelta(days=(7 - date.today().weekday()) % 7 + 7)
        booking = self.client.post(
            "/api/reservations",
            json={
                "date": future_monday.isoformat(),
                "time": "17:00",
                "guests": 2,
                "name": "Test Guest",
                "email": "guest@example.com",
                "phone": "",
            },
        )
        first_signup = self.client.post(
            "/api/newsletter", json={"email": "guest@example.com"}
        )
        second_signup = self.client.post(
            "/api/newsletter", json={"email": "guest@example.com"}
        )

        self.assertEqual(booking.status_code, 200)
        self.assertEqual(booking.json["status"], "confirmed")
        self.assertEqual(first_signup.json["status"], "subscribed")
        self.assertEqual(second_signup.json["status"], "already")


if __name__ == "__main__":
    unittest.main()
