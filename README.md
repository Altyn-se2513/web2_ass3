# Assignment 3: Personal Profile REST API

**Student:** Abdinurova Altyn  
**Group:** SE-2513  
**Course:** Web Technologies 2 (Back End)  
**Database:** PostgreSQL 18, `portfolio_db`  
**Base URL:** `http://localhost:3000`

## 1. Project

The project is an Express REST API for creating, reading, updating, and deleting personal profiles. Data is stored in PostgreSQL, so it remains available after restarting the Node.js server.

The MVC structure contains:

- `routes/profileRoutes.js` — API routes
- `controllers/profile.controller.js` — request handling
- `models/profile.model.js` — parameterized SQL
- `middleware/validateProfile.js` — body validation
- `middleware/validateId.js` — profile ID validation
- `middleware/errors.js` — 400, 404, 409, and 500 responses
- `config/db.js` — shared PostgreSQL pool
- `database/schema.sql` and `database/seed.sql` — table and seed data

![Project structure and server startup](<screen/скринхзкакой5.png>)

## 2. Setup

Install dependencies:

```bash
npm install
npm start
```

Create `.env` from `.env.example` and use local PostgreSQL credentials:

```env
PGHOST=localhost
PGPORT=5432
PGDATABASE=portfolio_db
PGUSER=postgres
PGPASSWORD=your_password_here
```

`.env` is excluded by `.gitignore` and must not be committed.

Create and seed the database:

```bash
psql -U postgres -d portfolio_db -f database/schema.sql
psql -U postgres -d portfolio_db -f database/seed.sql
```

![Profiles table schema in pgAdmin](<screen/скринхзкакой.png>)

![Schema and seed scripts](<screen/скринхзкакой2.png>)

![Seed profiles](<screen/скринхзкакой3.png>)

Verify the database:

```sql
SELECT * FROM profiles ORDER BY id;
```

![Three seed profiles](screen/01_db_seed.png)

## 3. Database

| Column | Type | Constraint |
|---|---|---|
| `id` | `SERIAL` | Primary key |
| `name` | `VARCHAR(100)` | Not null |
| `email` | `VARCHAR(150)` | Unique, not null |
| `professional_title` | `VARCHAR(100)` | Not null |
| `bio` | `TEXT` | Nullable |
| `created_at` | `TIMESTAMP` | Current timestamp |

The `SERIAL` sequence does not reset after deleting rows or failed inserts. This is why an ID such as `7` can appear after earlier inserts and deletes.

## 4. API

| Method | Endpoint | Result |
|---|---|---|
| `GET` | `/api/profiles` | `200`, all profiles |
| `GET` | `/api/profiles/:id` | `200` or `404` |
| `POST` | `/api/profiles` | `201` |
| `PUT` | `/api/profiles/:id` | `200` or `404` |
| `DELETE` | `/api/profiles/:id` | `204` or `404` |

Example request body:

```json
{
  "name": "Dana",
  "email": "dana@example.com",
  "professional_title": "Data Engineer",
  "bio": "PostgreSQL and data pipelines"
}
```

All SQL values are passed as parameters:

```js
pool.query(
  'SELECT * FROM profiles WHERE id = $1',
  [id]
);
```

The title filter also uses parameterized SQL and treats `%` and `_` as literal characters:

```js
const escapedTitle = String(title).replace(/[\\%_]/g, ch => '\\' + ch);
pool.query(
  'SELECT * FROM profiles WHERE professional_title ILIKE $1 ORDER BY id',
  [`%${escapedTitle}%`]
);
```

## 5. Error Handling

| Situation | Status |
|---|---|
| Invalid name, email, title, or ID format | `400` |
| Missing profile or out-of-range ID | `404` |
| Unknown route | `404` |
| Duplicate email / PostgreSQL `23505` | `409` |
| Database or unexpected server failure | `500` |

![Invalid email](<screen/400 Bad Request.png>)

![Invalid profile ID](<screen/400 Bad Request 2.png>)

![Unknown route](<screen/404 Not Found.png>)

![Database unavailable](<screen/500 Internal Server Error.png>)

## 6. Postman Verification

| Check | URL or body | Expected | Result |
|---|---|---|---|
| Long name | `POST /api/profiles`, `name` with 101 characters | `400` | Pass |
| Out-of-range ID | `GET /api/profiles/99999999999` | `404` | Pass |
| Case-insensitive duplicate email | `POST /api/profiles`, email equal to existing email ignoring case | `409` | Pass |
| Literal percent | `GET /api/profiles?title=%25` | `200`, `[]` | Pass |
| Developer filter | `GET /api/profiles?title=developer` | `200`, 2 profiles | Pass |

### 6.1. Name longer than 100 characters

```json
{
  "name": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  "email": "test@example.com",
  "professional_title": "Tester",
  "bio": "test"
}
```

![POST with a 101-character name — 400](screen/101.jpg)

![Additional 101-character name test](screen/скринн.jpg)

Response: `400 Bad Request`

```json
{"error":"name must be at most 100 characters"}
```

### 6.2. Out-of-range profile ID

```http
GET /api/profiles/99999999999
```

![Out-of-range ID — 404](screen/гет.jpg)

Response: `404 Not Found`

```json
{"error":"Profile not found"}
```

### 6.3. Duplicate email with different capitalization

```json
{
  "name": "Alex Upper",
  "email": "ALEX@EXAMPLE.COM",
  "professional_title": "Tester",
  "bio": "test"
}
```

![Duplicate email check](screen/скрин2.jpg)

The email is normalized to lowercase, and PostgreSQL's unique constraint is converted from error `23505` to `409 Conflict`.

![Duplicate email — 409](screen/15_post_duplicate_email_409.png)

### 6.4. Literal `%` title filter

```http
GET /api/profiles?title=%25
```

This URL represents the literal character `%`. Wildcard escaping prevents it from matching every title.

![Literal percent filter](screen/гет2.jpg)

Response: `200 OK`, empty array `[]`.

### 6.5. Developer title filter

```http
GET /api/profiles?title=developer
```

![Developer title filter — 200 with two profiles](screen/скрин.jpg)

The result contains Alex Kim and Maria Lee:

```json
[
  {"id":1,"name":"Alex Kim","professional_title":"Backend Developer"},
  {"id":2,"name":"Maria Lee","professional_title":"Frontend Developer"}
]
```

![Developer filter result](screen/04_get_filter_developer.png)

## 7. Persistence and Restart

PostgreSQL remains connected after Node.js restarts:

1. Start: `npm start`
2. Stop: `Ctrl+C`
3. Start again: `npm start`
4. Run `GET /api/profiles/4` or any existing ID

![Server startup](screen/02_server_start.png)

![Profile persistence after restart](screen/07_get_id4_after_restart.png)

![Restarted project and terminal](<screen/скринхзкакой4.png>)

## 8. Main Test Screenshots

![GET all profiles](screen/03_get_all.png)

![GET nonexistent title](screen/05_get_filter_nonexistent.png)

![POST creates profile](screen/06_post_dana_id4.png)

![Database after POST](screen/08_db_after_post_4rows.png)

![PUT updates profile](screen/09_put_id4_data_engineer.png)

![Repeat POST](screen/10_repeat_post_dana_id7.png)

![Repeat PUT](screen/11_repeat_put_id7_data_engineer.png)

![Database after PUT](screen/12_db_after_put_id7.png)

![DELETE returns 204](screen/13_delete_id7_204.png)

![Database after DELETE](screen/14_db_after_delete_3rows.png)

![Missing name — 400](screen/16_post_missing_name_400.png)

![Deleted profile — 404](screen/18_get_id4_after_delete_404.png)

## 9. Reflection

PostgreSQL persistence fixed the in-memory array limitation. Parameterized SQL prevents SQL injection, unique constraints prevent duplicate emails, and validation returns clear client errors.

The final fixes improved startup error handling, idle pool connection handling, case-insensitive email normalization, field length validation, large-ID handling, wildcard escaping, and PostgreSQL error mapping.

## 10. AI Usage

GitHub Copilot was used to inspect the project, organize the README, verify code behavior, and add the screenshot evidence.
