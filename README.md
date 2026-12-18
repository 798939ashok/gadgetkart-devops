# GadgetKart - V1

A basic full-stack e-commerce app built as a DevOps showcase project. Features are added version by version.

**V1 features**
- Signup & Login (JWT)
- All gadgets list - scroll & explore
- Add to Cart, view cart, remove from cart

**Next update - V2:** Search & Save

## Tech stack

| Layer    | Tech                              |
|----------|-----------------------------------|
| Frontend | React + Vite + Tailwind CSS       |
| Backend  | Python + Flask (PyMySQL, PyJWT)   |
| Database | MariaDB                           |
| Runtime  | Docker + Docker Compose           |

## Folder structure

```
gadgetkart-v1/
  frontend/            React app + Dockerfile + nginx.conf
  backend/             Flask app + requirements.txt + Dockerfile
  docker-compose.yml
  .env.example
  README.md
```

## Run with Docker (recommended)

```bash
cp .env.example .env        # then edit passwords and JWT_SECRET
docker compose up --build -d
```

Open http://localhost (frontend). Backend runs on http://localhost:5000.
Tables are created and the 8 sample gadgets are seeded automatically on first start.

Stop: `docker compose down` (add `-v` to also delete the database volume).

## Environment variables

| Variable           | Used by         | Description                       |
|--------------------|-----------------|-----------------------------------|
| DB_HOST            | backend         | Database host (`db` in compose)   |
| DB_PORT            | backend         | Database port (3306)              |
| DB_NAME            | backend + db    | Database name                     |
| DB_USER            | backend + db    | Database user                     |
| DB_PASSWORD        | backend + db    | Database password                 |
| DB_ROOT_PASSWORD   | db              | MariaDB root password             |
| JWT_SECRET         | backend         | Secret used to sign JWT tokens    |

## Run locally without Docker

Backend (needs a running MariaDB/MySQL with the DB and user created):

Create the virtual environment (same on all OS):

```bash
cd backend
python -m venv venv
```

Activate it - the command depends on your OS / terminal:

| OS / Terminal            | Activate command              |
|--------------------------|-------------------------------|
| Windows - PowerShell     | `venv\Scripts\Activate.ps1`   |
| Windows - CMD            | `venv\Scripts\activate.bat`   |
| Windows - Git Bash       | `source venv/Scripts/activate`|
| Linux / macOS            | `source venv/bin/activate`    |

Note: on Windows the folder is `Scripts`, not `bin`, and `source` does not work in PowerShell/CMD.
If PowerShell says "running scripts is disabled", run this once and try again:
`Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

Then install and run (you should see `(venv)` before your prompt):

```bash
pip install -r requirements.txt
```

Easiest: create `backend/.env` (the app loads it automatically). For local MySQL use `DB_HOST=localhost`
(`db` is only for Docker), and the same user/password you created in MySQL:

```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=gadgetkart
DB_USER=gadgetkart_user
DB_PASSWORD=yourpass
JWT_SECRET=secret
```

Then run `python app.py`. Or set the environment variables manually instead:

```bash
# Linux / macOS / Git Bash
export DB_HOST=localhost DB_PORT=3306 DB_NAME=gadgetkart DB_USER=gadgetkart_user DB_PASSWORD=yourpass JWT_SECRET=secret
python app.py
```

```powershell
# Windows PowerShell
$env:DB_HOST="localhost"; $env:DB_PORT="3306"; $env:DB_NAME="gadgetkart"
$env:DB_USER="gadgetkart_user"; $env:DB_PASSWORD="yourpass"; $env:JWT_SECRET="secret"
python app.py
```

Easiest option on any OS: skip the venv and use Docker (`docker compose up --build -d`), see above.

Frontend:

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173 (proxies /api to http://localhost:5000)
```

## API

| Method | Endpoint            | Auth | Description                       |
|--------|---------------------|------|-----------------------------------|
| POST   | /api/signup         | No   | Create user                       |
| POST   | /api/login          | No   | Login, returns JWT                |
| GET    | /api/gadgets        | Yes  | 8 sample gadgets                  |
| POST   | /api/cart           | Yes  | Add product to cart `{gadget_id}` |
| GET    | /api/cart/:user_id  | Yes  | Get cart products                 |
| DELETE | /api/cart/:id       | Yes  | Remove from cart                  |
| GET    | /api/health         | No   | Health check                      |

Send the token as `Authorization: Bearer <token>`.

## Database tables

- `users(id, name, phone, email, password)` - password is stored hashed
- `gadgets(id, name, price, image)`
- `cart(id, user_id, gadget_id)`

## Notes

- Gadget images are local SVGs served by the frontend (`frontend/public/images`).
- V1 intentionally has no search, categories, filters, wishlist, bill total or checkout.


