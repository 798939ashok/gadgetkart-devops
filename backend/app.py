import os
import re
import time
from datetime import datetime, timedelta, timezone
from functools import wraps

import jwt
import pymysql
from flask import Flask, g, jsonify, request
from dotenv import load_dotenv
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash

# Local run: reads backend/.env if present. Docker passes real env vars, which win.
load_dotenv()

app = Flask(__name__)
CORS(app)

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_NAME = os.getenv("DB_NAME", "gadgetkart")
DB_USER = os.getenv("DB_USER", "gadgetkart_user")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
JWT_SECRET = os.getenv("JWT_SECRET", "change-me")
JWT_EXPIRY_HOURS = 24

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_RE = re.compile(r"^\+?\d{10,15}$")

SAMPLE_GADGETS = [
    ("Smartphone X1", 24999, "/images/mobile.svg"),
    ("Wireless Headphones Pro", 3499, "/images/headphones.svg"),
    ("Smart Watch S2", 5999, "/images/watch.svg"),
    ("Ultrabook Laptop 14", 54999, "/images/laptop.svg"),
    ("True Wireless Earbuds", 1999, "/images/earbuds.svg"),
    ("Bluetooth Speaker Boom", 2499, "/images/speaker.svg"),
    ("Tablet Tab 10", 17999, "/images/tablet.svg"),
    ("Mirrorless Camera C5", 42999, "/images/camera.svg"),
]


# ---------------------------------------------------------------- database
def connect():
    return pymysql.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True,
    )


def get_db():
    if "db" not in g:
        g.db = connect()
    return g.db


@app.teardown_appcontext
def close_db(_exc):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db(retries=30, delay=2):
    """Create tables and seed gadgets. Retries while the DB container starts."""
    last_error = None
    for _ in range(retries):
        try:
            conn = connect()
            break
        except pymysql.MySQLError as exc:
            last_error = exc
            print(f"[db] waiting for database... ({exc})", flush=True)
            time.sleep(delay)
    else:
        raise RuntimeError(f"Could not connect to database: {last_error}")

    with conn.cursor() as cur:
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                email VARCHAR(150) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS gadgets (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(150) NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                image VARCHAR(255) NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS cart (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                gadget_id INT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (gadget_id) REFERENCES gadgets(id) ON DELETE CASCADE
            )
            """
        )
        cur.execute("SELECT COUNT(*) AS c FROM gadgets")
        if cur.fetchone()["c"] == 0:
            cur.executemany(
                "INSERT INTO gadgets (name, price, image) VALUES (%s, %s, %s)",
                SAMPLE_GADGETS,
            )
            print("[db] seeded 8 sample gadgets", flush=True)
    conn.commit()
    conn.close()


# -------------------------------------------------------------------- auth
def make_token(user):
    payload = {
        "user_id": user["id"],
        "email": user["email"],
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def auth_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify({"error": "Missing token"}), 401
        try:
            data = jwt.decode(header[7:], JWT_SECRET, algorithms=["HS256"])
        except jwt.PyJWTError:
            return jsonify({"error": "Invalid or expired token"}), 401
        g.user_id = data["user_id"]
        return fn(*args, **kwargs)

    return wrapper


# ------------------------------------------------------------------ routes
@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.post("/api/signup")
def signup():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    phone = (data.get("phone") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    confirm = data.get("confirm_password")

    if not name:
        return jsonify({"error": "Name is required"}), 400
    if not PHONE_RE.match(phone):
        return jsonify({"error": "Enter a valid phone number (10-15 digits)"}), 400
    if not EMAIL_RE.match(email):
        return jsonify({"error": "Enter a valid email"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    if confirm is not None and confirm != password:
        return jsonify({"error": "Passwords do not match"}), 400

    with get_db().cursor() as cur:
        cur.execute("SELECT id FROM users WHERE email = %s", (email,))
        if cur.fetchone():
            return jsonify({"error": "Email already registered"}), 409
        cur.execute(
            "INSERT INTO users (name, phone, email, password) VALUES (%s, %s, %s, %s)",
            (name, phone, email, generate_password_hash(password)),
        )
        user_id = cur.lastrowid

    return jsonify({"message": "Signup successful", "user_id": user_id}), 201


@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    with get_db().cursor() as cur:
        cur.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cur.fetchone()

    if not user or not check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid email or password"}), 401

    return jsonify(
        {
            "token": make_token(user),
            "user": {"id": user["id"], "name": user["name"], "email": user["email"]},
        }
    )


@app.get("/api/gadgets")
@auth_required
def list_gadgets():
    with get_db().cursor() as cur:
        cur.execute("SELECT id, name, price, image FROM gadgets ORDER BY id")
        rows = cur.fetchall()
    for r in rows:
        r["price"] = float(r["price"])
    return jsonify(rows)


@app.post("/api/cart")
@auth_required
def add_to_cart():
    data = request.get_json(silent=True) or {}
    gadget_id = data.get("gadget_id")
    if not isinstance(gadget_id, int):
        return jsonify({"error": "gadget_id is required"}), 400

    with get_db().cursor() as cur:
        cur.execute("SELECT id FROM gadgets WHERE id = %s", (gadget_id,))
        if not cur.fetchone():
            return jsonify({"error": "Gadget not found"}), 404
        cur.execute(
            "SELECT id FROM cart WHERE user_id = %s AND gadget_id = %s",
            (g.user_id, gadget_id),
        )
        existing = cur.fetchone()
        if existing:
            return jsonify({"message": "Already in cart", "id": existing["id"]}), 200
        cur.execute(
            "INSERT INTO cart (user_id, gadget_id) VALUES (%s, %s)",
            (g.user_id, gadget_id),
        )
        cart_id = cur.lastrowid

    return jsonify({"message": "Added to cart", "id": cart_id}), 201


@app.get("/api/cart/<int:user_id>")
@auth_required
def get_cart(user_id):
    if user_id != g.user_id:
        return jsonify({"error": "Forbidden"}), 403
    with get_db().cursor() as cur:
        cur.execute(
            """
            SELECT c.id, c.gadget_id, g.name, g.price, g.image
            FROM cart c JOIN gadgets g ON g.id = c.gadget_id
            WHERE c.user_id = %s ORDER BY c.id
            """,
            (user_id,),
        )
        rows = cur.fetchall()
    for r in rows:
        r["price"] = float(r["price"])
    return jsonify(rows)


@app.delete("/api/cart/<int:cart_id>")
@auth_required
def remove_from_cart(cart_id):
    with get_db().cursor() as cur:
        cur.execute(
            "DELETE FROM cart WHERE id = %s AND user_id = %s", (cart_id, g.user_id)
        )
        if cur.rowcount == 0:
            return jsonify({"error": "Cart item not found"}), 404
    return jsonify({"message": "Removed from cart"})


init_db()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
