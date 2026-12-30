# Personal Portfolio Management System

**Student:** Abdinurova Altyn  
**Group:** SE-2513  
**Course:** Web Technologies 2 (Back End), Astana IT University  
**Database:** PostgreSQL 18, database `portfolio_db`  
**Base URL:** `http://localhost:3000`

## 1. Project Overview

This project is a REST API for managing personal profiles. It is implemented with Node.js, Express 5, and PostgreSQL, and uses an MVC-style structure:

- `routes/` connects HTTP URLs to controller functions.
- `controllers/` handles successful responses and missing resources.
- `models/` performs parameterized PostgreSQL queries.
- `middleware/` validates request data and centralizes error responses.
- `config/db.js` creates and shares one PostgreSQL connection pool.
- `database/` contains the table definition and initial seed data.

The API uses PostgreSQL instead of an in-memory array. Profiles remain saved after the Node.js process or server is restarted.

## 2. Setup

### 2.1. Install and configure

Run the following command from the project root:

```bash
npm install
```

Create the PostgreSQL database `portfolio_db`, then copy the example environment file:

```bash
copy .env.example .env
```

Fill in the local PostgreSQL credentials:

```env
PGHOST=localhost
PGPORT=5432
PGDATABASE=portfolio_db
PGUSER=postgres
PGPASSWORD=your_password_here
```

The `.env` file contains credentials and must not be committed. `.env` is excluded by `.gitignore`, while `.env.example` safely documents the required variable names.

### 2.2. Create and seed the database

Execute the scripts in this order:

```bash
psql -U postgres -d portfolio_db -f database/schema.sql
psql -U postgres -d portfolio_db -f database/seed.sql
```

The database schema creates the `profiles` table and its constraints:

```sql
CREATE TABLE IF NOT EXISTS profiles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    professional_title VARCHAR(100) NOT NULL,
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

The seed script inserts three profiles and uses `ON CONFLICT (email) DO NOTHING` so it can be run repeatedly.

![Profiles table created in pgAdmin](<screen/скринхзкакой.png>)

![Schema and seed scripts executed in pgAdmin](<screen/скринхзкакой2.png>)

![Seed profiles after database initialization](<screen/скринхзкакой3.png>)

Verify the data directly in PostgreSQL:

```sql
SELECT * FROM profiles ORDER BY id;
```

![Fresh verification of the three seed profiles](screen/01_db_seed.png)

### 2.3. Start the server

```bash
npm start
```

The server should print the database name and the listening URL:

```text
Connected to database: portfolio_db
Server running on http://localhost:3000
```

Start logic first verifies PostgreSQL and then calls `app.listen()`. The listen callback checks an startup error, so a busy port does not produce a false “Server running” message.

![VS Code project and successful server startup](<screen/скринхзкакой4.png>)

![Model parameterization and successful server restart](<screen/скринхзкакой5.png>)

## 3. Database Schema

| Column | PostgreSQL type | Constraint |
| --- | --- | --- |
| `id` | `SERIAL` | Primary key |
| `name` | `VARCHAR(100)` | Not null |
| `email` | `VARCHAR(150)` | Unique and not null |
| `professional_title` | `VARCHAR(100)` | Not null |
| `bio` | `TEXT` | Nullable |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |

`SERIAL` is backed by a PostgreSQL sequence. The sequence advances on successful inserts and on failed or duplicate inserts. Therefore, deleting a row or repeating a sequence with conflicts does not reset the next ID.

## 4. API Endpoints

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| `GET` | `/api/profiles` | Returns all profiles, optionally filtered with `?title=` | `200` |
| `GET` | `/api/profiles/:id` | Returns one profile by ID | `200` or `404` |
| `POST` | `/api/profiles` | Creates a profile | `201` |
| `PUT` | `/api/profiles/:id` | Replaces all required profile fields | `200` or `404` |
| `DELETE` | `/api/profiles/:id` | Deletes a profile and sends no response body | `204` or `404` |

Example profile body:

```json
{
  "name": "Dana",
  "email": "dana@example.com",
  "professional_title": "Data Engineer",
  "bio": "PostgreSQL and data pipelines"
}
```

### 4.1. Read all profiles

```http
GET /api/profiles
```

![GET all profiles](screen/03_get_all.png)

The optional title filter is applied in SQL with `ILIKE`:

```http
GET /api/profiles?title=developer
```

This request uses a parameterized pattern and returns matching profiles:

![Filter profiles by developer title](screen/04_get_filter_developer.png)

If no profile matches, PostgreSQL returns zero rows and the API returns an empty array:

![Empty title-filter result](screen/05_get_filter_nonexistent.png)

### 4.2. Create and verify persistence

```http
POST /api/profiles
```

The insert is parameterized and has `RETURNING *`, so PostgreSQL supplies the generated ID and all stored fields in one result:

![POST creates Dana](screen/06_post_dana_id4.png)

The inserted row is visible in PostgreSQL:

![Four rows after the POST request](screen/08_db_after_post_4rows.png)

After stopping and starting Node.js again, the profile is still available:

```http
GET /api/profiles/4
```

![Profile remains after server restart](screen/07_get_id4_after_restart.png)

This confirms disk persistence in PostgreSQL rather than process memory.

### 4.3. Update, delete, and ID behavior

`PUT` replaces the supplied name, email, professional title, and bio, while preserving `id` and `created_at`.

![PUT updates the profile title](screen/09_put_id4_data_engineer.png)

In repeated test runs, PostgreSQL may assign an ID such as `7` rather than `4`. This happened after inserts and deletions consumed sequence values:

![Repeat POST assigned ID 7](screen/10_repeat_post_dana_id7.png)

![Repeat PUT updated ID 7](screen/11_repeat_put_id7_data_engineer.png)

![pgAdmin after updating ID 7](screen/12_db_after_put_id7.png)

Deleting with `204 No Content` leaves no JSON body:

```http
DELETE /api/profiles/7
```

![DELETE returns 204](screen/13_delete_id7_204.png)

![pgAdmin after deletion](screen/14_db_after_delete_3rows.png)

A later request for the deleted ID returns `404`:

![Deleted profile is not found](screen/18_get_id4_after_delete_404.png)

## 5. Error Handling and Validation

| Condition | HTTP status | Response behavior |
| --- | --- | --- |
| Missing required field or invalid email format | `400 Bad Request` | Validation middleware returns a specific field error |
| Invalid positive-ID format | `400 Bad Request` | `validateId` rejects non-numeric or non-positive IDs |
| Profile does not exist | `404 Not Found` | Controller returns `Profile not found` |
| Unknown API route | `404 Not Found` | Central `notFound` middleware returns the method and URL |
| Duplicate unique email | `409 Conflict` | PostgreSQL error code `23505` is converted to a conflict |
| PostgreSQL or unexpected server failure | `500 Internal Server Error` | Central error handler hides internal details |

Example invalid email test:

![POST with invalid email returns 400](<screen/400 Bad Request.png>)

Example invalid ID test:

![GET with non-positive ID returns 400](<screen/400 Bad Request 2.png>)

Unknown routes do not fall through to a profile lookup:

![Unknown route returns 404](<screen/404 Not Found.png>)

When PostgreSQL is stopped, a database query fails and the central error handler returns `500`:

![Database failure returns 500](<screen/500 Internal Server Error.png>)

Duplicate email violations are handled specifically as conflicts rather than generic server errors:

![Duplicate email returns 409](screen/15_post_duplicate_email_409.png)

Missing names and other required fields are rejected by validation:

![Missing name returns 400](screen/16_post_missing_name_400.png)

## 6. Architecture and Request Flow

A request follows this path:

```text
Postman / browser
        |
        v
Express route
        |
        v
Validation middleware
        |
        v
Controller
        |
        v
Profile model
        |
        v
PostgreSQL pool
        |
        v
profiles table
```

SQL values are passed separately from SQL text. For example:

```js
pool.query(
  'SELECT * FROM profiles WHERE id = $1',
  [id]
);
```

The `$1`, `$2`, and later placeholders prevent untrusted input from being interpreted as SQL. This shared pool is created in `config/db.js`, and `pg` uses it for all database operations.

## 7. Postman Test Results

| # | Request | Expected | Actual result | Status |
| ---: | --- | --- | --- | --- |
| 1 | `GET /api/profiles` | `200`, seed profiles | Three seeded rows returned | Pass |
| 2 | `GET /api/profiles?title=developer` | `200`, developer matches | Backend and Frontend Developer profiles | Pass |
| 3 | `GET /api/profiles?title=nonexistent` | `200`, `[]` | Empty array returned | Pass |
| 4 | `POST /api/profiles` | `201`, generated ID | Dana created successfully | Pass |
| 5 | Restart server, `GET /api/profiles/4` | `200`, persisted row | Dana remained in PostgreSQL | Pass |
| 6 | `PUT /api/profiles/4` | `200`, updated title | Title changed to Data Engineer | Pass |
| 7 | `POST /api/profiles` with duplicate email | `409 Conflict` | `23505` converted to conflict response | Pass |
| 8 | `POST /api/profiles` without `name` | `400 Bad Request` | `name is required` returned | Pass |
| 9 | `POST /api/profiles` with invalid email | `400 Bad Request` | `email format is invalid` returned | Pass |
| 10 | `GET /api/profiles/abc` | `400 Bad Request` | Invalid ID message returned | Pass |
| 11 | `GET /api/unknown` | `404 Not Found` | Unknown route message returned | Pass |
| 12 | `DELETE /api/profiles/7` | `204 No Content` | Empty successful response | Pass |
| 13 | `GET /api/profiles/7` after delete | `404 Not Found` | Profile not found | Pass |
| 14 | Stop PostgreSQL, `GET /api/profiles` | `500 Internal Server Error` | Server returned controlled error | Pass |

The screenshot captions and Postman results show the same API behavior. A separate screenshot was used for each major test step rather than one image being repeated for unrelated results.

## 8. PostgreSQL Restart and Startup Behavior

PostgreSQL data remains on disk while Node.js restarts. After `Ctrl+C`, run `npm start` again and request the profile again. The database connection is recreated by the shared pool.

![VS Code terminal after restarting the Node.js server](<screen/скринхзкакой4.png>)

When PostgreSQL has an idle connection failure, `pool.on('error')` logs the event. This listener prevents an idle client error from becoming an uncaught process crash.

## 9. Reflection

Moving the project from arrays to PostgreSQL solved persistence. Records now survive application restarts, and constraints such as unique emails are enforced by the database. PostgreSQL sequence behavior was also an important lesson: deleting a profile or encountering a duplicate insert does not roll back or reset `SERIAL`.

The review identified startup and error-handling problems. The listen callback now reports port errors instead of printing success on a busy port. PostgreSQL error `23505` is returned as `409`, invalid input is returned as `400`, missing profiles and routes are `404`, and database failures are `500`.

The correction changed server startup, database pool handling, validation/error handling, and controllers. Database routes, schema, and seed scripts retain their MVC and SQL structure.

## 10. AI Usage Acknowledgment

GitHub Copilot was used to inspect and organize the project, correct README inaccuracies, rewrite the README contextually, and insert screenshots into the relevant sections.
