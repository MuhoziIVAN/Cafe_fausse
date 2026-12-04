from __future__ import annotations

import os
import random
import re
from datetime import date, datetime, time, timedelta
from typing import Any
from uuid import UUID, uuid4
from zoneinfo import ZoneInfo

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, UniqueConstraint, func, select
from sqlalchemy.dialects.postgresql import insert as postgresql_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.types import Uuid
from werkzeug.exceptions import BadRequest

db = SQLAlchemy()
RESTAURANT_TZ = ZoneInfo("America/New_York")
EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


class Customer(db.Model):
    __tablename__ = "customers"
    __table_args__ = (CheckConstraint("email = lower(trim(email))"),)

    customer_id = db.Column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    name = db.Column(String(100))
    email = db.Column(String(255), nullable=False, unique=True)
    phone = db.Column(String(30))
    newsletter_signup = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class Reservation(db.Model):
    __tablename__ = "reservations"
    __table_args__ = (
        UniqueConstraint("time_slot", "table_number", name="uq_reservations_slot_table"),
        db.CheckConstraint("table_number BETWEEN 1 AND 30"),
        db.CheckConstraint("guest_count >= 1"),
    )

    reservation_id = db.Column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    customer_id = db.Column(
        Uuid(as_uuid=True),
        ForeignKey("customers.customer_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    time_slot = db.Column(DateTime(timezone=True), nullable=False)
    table_number = db.Column(db.Integer, nullable=False)
    guest_count = db.Column(db.Integer, nullable=False)
    created_at = db.Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class BookingSettings(db.Model):
    __tablename__ = "booking_settings"
    __table_args__ = (
        CheckConstraint("id = 1"),
        CheckConstraint("table_count BETWEEN 1 AND 30"),
    )

    id = db.Column(db.Integer, primary_key=True, default=1)
    slot_minutes = db.Column(db.Integer, nullable=False, default=30)
    last_seating_minutes_before_close = db.Column(db.Integer, nullable=False, default=60)
    max_party_size = db.Column(db.Integer, nullable=False, default=12)
    table_count = db.Column(db.Integer, nullable=False, default=30)
    max_days_ahead = db.Column(db.Integer, nullable=False, default=90)


class SlotIsFull(Exception):
    pass


def _insert_for(table: Any) -> Any:
    dialect = db.session.get_bind().dialect.name
    if dialect == "postgresql":
        return postgresql_insert(table)
    if dialect == "sqlite":
        return sqlite_insert(table)
    raise RuntimeError(f"Unsupported database dialect: {dialect}")


def _parse_date(value: Any) -> date | None:
    if not isinstance(value, str):
        return None
    try:
        parsed = date.fromisoformat(value)
    except ValueError:
        return None
    return parsed if parsed.isoformat() == value else None


def _slots_for_date(target: date, settings: BookingSettings) -> list[datetime]:
    closing_time = time(21) if target.weekday() == 6 else time(23)
    last_seating = (
        datetime.combine(target, closing_time) - timedelta(minutes=settings.last_seating_minutes_before_close)
    ).time()
    current_time = datetime.now(RESTAURANT_TZ)
    slot_time = time(17)
    slots: list[datetime] = []

    while slot_time <= last_seating:
        slot = datetime.combine(target, slot_time, tzinfo=RESTAURANT_TZ)
        if slot > current_time:
            slots.append(slot)
        slot_time = (
            datetime.combine(target, slot_time) + timedelta(minutes=settings.slot_minutes)
        ).time()
    return slots


def _booking_settings() -> BookingSettings:
    settings = db.session.get(BookingSettings, 1)
    if settings is None:
        raise RuntimeError("The booking_settings row with id 1 is missing.")
    return settings


def _json_body() -> tuple[dict[str, Any] | None, str | None]:
    if not request.is_json:
        return None, "Send a JSON request."
    try:
        payload = request.get_json()
    except BadRequest:
        return None, "Send valid JSON."
    if not isinstance(payload, dict):
        return None, "Send a JSON object."
    return payload, None


def create_app(test_config: dict[str, Any] | None = None) -> Flask:
    app = Flask(__name__)
    database_url = os.environ.get("DATABASE_URL", "").strip()
    if database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql+psycopg://", 1)
    elif database_url.startswith("postgresql://"):
        database_url = database_url.replace("postgresql://", "postgresql+psycopg://", 1)

    if test_config is None and not database_url:
        raise RuntimeError("Set DATABASE_URL to your PostgreSQL connection string.")

    app.config.update(
        SQLALCHEMY_DATABASE_URI=database_url,
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
    )
    if test_config is not None:
        app.config.update(test_config)
    db.init_app(app)

    allowed_origins = [
        origin.strip()
        for origin in os.environ.get(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}})

    @app.get("/api/health")
    def health() -> tuple[Any, int] | Any:
        try:
            db.session.execute(select(1))
        except SQLAlchemyError:
            app.logger.exception("Database health check failed")
            return jsonify({"error": "Database is unavailable."}), 503
        return jsonify({"status": "ok"})

    @app.get("/api/availability")
    def availability() -> tuple[Any, int] | Any:
        target = _parse_date(request.args.get("date"))
        if target is None:
            return jsonify({"error": "Choose a valid date."}), 400
        try:
            settings = _booking_settings()
            slots = _slots_for_date(target, settings)
            booked = dict(
                db.session.execute(
                    select(Reservation.time_slot, func.count(Reservation.reservation_id))
                    .where(Reservation.time_slot.in_(slots))
                    .group_by(Reservation.time_slot)
                ).all()
            )
            response_slots = [
                {
                    "slot": slot.strftime("%H:%M"),
                    "tablesLeft": max(0, settings.table_count - booked.get(slot, 0)),
                }
                for slot in slots
            ]
            return jsonify({"slots": response_slots, "error": None})
        except (SQLAlchemyError, RuntimeError):
            db.session.rollback()
            app.logger.exception("Could not load booking availability")
            return jsonify(
                {"slots": [], "error": "Could not load times. Please try again."}
            ), 503

    @app.post("/api/reservations")
    def create_reservation() -> tuple[Any, int] | Any:
        payload, body_error = _json_body()
        if body_error:
            return jsonify({"status": "invalid", "message": body_error}), 400
        assert payload is not None

        target = _parse_date(payload.get("date"))
        slot_text = payload.get("time")
        guests = payload.get("guests")
        name = payload.get("name")
        email = payload.get("email")
        phone = payload.get("phone", "")
        if (
            target is None
            or not isinstance(slot_text, str)
            or not re.fullmatch(r"\d{2}:\d{2}", slot_text)
            or not isinstance(guests, int)
            or isinstance(guests, bool)
            or not isinstance(name, str)
            or not isinstance(email, str)
            or not isinstance(phone, str)
        ):
            return jsonify({"status": "invalid", "message": "Check your booking details."})

        clean_name = name.strip()
        clean_email = email.strip().lower()
        clean_phone = phone.strip()
        if len(clean_name) < 2 or len(clean_name) > 100:
            return jsonify({"status": "invalid", "message": "Enter your name.", "field": "name"})
        if len(clean_email) > 255 or not EMAIL_PATTERN.fullmatch(clean_email):
            return jsonify(
                {"status": "invalid", "message": "Enter a valid email address.", "field": "email"}
            )
        if len(clean_phone) > 30 or (
            clean_phone and not re.fullmatch(r"[\d\s()+-]{7,}", clean_phone)
        ):
            return jsonify(
                {"status": "invalid", "message": "Enter a valid phone number.", "field": "phone"}
            )

        try:
            with db.session.begin():
                settings = _booking_settings()
                if target > datetime.now(RESTAURANT_TZ).date() + timedelta(
                    days=settings.max_days_ahead
                ):
                    return jsonify(
                        {
                            "status": "invalid",
                            "message": f"Bookings open up to {settings.max_days_ahead} days ahead.",
                        }
                    )
                if guests < 1 or guests > settings.max_party_size:
                    return jsonify(
                        {
                            "status": "invalid",
                            "message": f"Parties of 1 to {settings.max_party_size} guests can book online.",
                            "field": "guests",
                        }
                    )

                try:
                    slot_clock = time.fromisoformat(slot_text)
                except ValueError:
                    return jsonify(
                        {"status": "invalid", "message": "Choose an available time.", "field": "time"}
                    )
                slot = datetime.combine(target, slot_clock, tzinfo=RESTAURANT_TZ)
                if slot not in _slots_for_date(target, settings):
                    return jsonify(
                        {"status": "invalid", "message": "That time is not available for booking."}
                    )

                customer_statement = (
                    _insert_for(Customer)
                    .values(
                        name=clean_name,
                        email=clean_email,
                        phone=clean_phone or None,
                    )
                    .on_conflict_do_update(
                        index_elements=[Customer.email],
                        set_={
                            "name": clean_name,
                            "phone": func.coalesce(clean_phone or None, Customer.phone),
                        },
                    )
                    .returning(Customer.customer_id)
                )
                customer_id = db.session.execute(customer_statement).scalar_one()

                tables = list(range(1, settings.table_count + 1))
                random.shuffle(tables)
                for table_number in tables:
                    reservation_statement = (
                        _insert_for(Reservation)
                        .values(
                            customer_id=customer_id,
                            time_slot=slot,
                            table_number=table_number,
                            guest_count=guests,
                        )
                        .on_conflict_do_nothing(
                            index_elements=[Reservation.time_slot, Reservation.table_number]
                        )
                        .returning(Reservation.reservation_id)
                    )
                    if db.session.execute(reservation_statement).scalar_one_or_none() is not None:
                        return jsonify(
                            {
                                "status": "confirmed",
                                "date": target.isoformat(),
                                "time": slot_text,
                                "guests": guests,
                                "tableNumber": table_number,
                            }
                        )
                raise SlotIsFull
        except SlotIsFull:
            return jsonify(
                {
                    "status": "full",
                    "message": f"Sorry, {slot_text} on {target.isoformat()} just filled up. Please choose another time — your details are kept.",
                }
            )
        except SQLAlchemyError:
            db.session.rollback()
            app.logger.exception("Could not create reservation")
            return jsonify({"status": "error", "message": "We couldn't complete your booking. Please try again."}), 503

    @app.post("/api/newsletter")
    def subscribe_newsletter() -> tuple[Any, int] | Any:
        payload, body_error = _json_body()
        if body_error:
            return jsonify({"status": "invalid", "message": body_error}), 400
        assert payload is not None
        email = payload.get("email")
        if (
            not isinstance(email, str)
            or len(email.strip()) > 255
            or not EMAIL_PATTERN.fullmatch(email.strip())
        ):
            return jsonify(
                {"status": "invalid", "message": "Please enter a valid email address."}
            )

        clean_email = email.strip().lower()
        try:
            with db.session.begin():
                current = db.session.execute(
                    select(Customer.newsletter_signup).where(Customer.email == clean_email)
                ).scalar_one_or_none()
                if current is True:
                    return jsonify(
                        {"status": "already", "message": "You're already on our list — thank you!"}
                    )

                statement = (
                    _insert_for(Customer)
                    .values(email=clean_email, newsletter_signup=True)
                    .on_conflict_do_update(
                        index_elements=[Customer.email],
                        set_={"newsletter_signup": True},
                    )
                )
                db.session.execute(statement)
            return jsonify(
                {
                    "status": "subscribed",
                    "message": "Thank you for subscribing to the Café Fausse newsletter.",
                }
            )
        except SQLAlchemyError:
            db.session.rollback()
            app.logger.exception("Could not subscribe newsletter email")
            return jsonify(
                {"status": "error", "message": "Subscription failed. Please try again."}
            ), 503

    with app.app_context():
        db.create_all()
        if db.session.get(BookingSettings, 1) is None:
            db.session.add(BookingSettings(id=1))
            db.session.commit()

    return app
