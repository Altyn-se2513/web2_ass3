# Personal Portfolio Management System (Assignment 3)

- **Student:** Abdinurova Altyn
- **Group:** SE-2513
- **Course:** Web Technologies 2 (Back End), Astana IT University
- **Database:** PostgreSQL 18 (`portfolio_db`)
- **Base URL:** `http://localhost:3000`

## Setup Steps
1. Clone the repository and install dependencies:
   ```bash
   npm install
   npm install pg dotenv
   ```
2. Create a PostgreSQL database named `portfolio_db` in pgAdmin 4 or `psql`.
3. Copy `.env.example` to `.env` and fill in your PostgreSQL credentials:
   ```env
   PGHOST=localhost
   PGPORT=5432
   PGDATABASE=portfolio_db
   PGUSER=postgres
   PGPASSWORD=your_password_here
   ```
4. Run the SQL scripts in order (`schema.sql` first, then `seed.sql`):
   ```bash
   psql -U postgres -d portfolio_db -f database/schema.sql
   psql -U postgres -d portfolio_db -f database/seed.sql
   ```
5. Verify the database table and seed rows:
   ```sql
   SELECT * FROM profiles ORDER BY id;
   ```
6. Start the Express server:
   ```bash
   node app.js
   ```
   Expected console output:
   ```text
   injected env (5) from .env
   Connected to database: portfolio_db
   Server running on http://localhost:3000
   ```

## API Endpoints
| Method | Endpoint | SQL Operation & Description |
| --- | --- | --- |
| GET | `/api/profiles` | `SELECT` — returns `200 OK` with an array of all profiles. Supports optional `?title=` filter (returns `[]` if no match). |
| GET | `/api/profiles/:id` | `SELECT` by ID — returns `200 OK` with one profile, or `404 Not Found` if missing. |
| POST | `/api/profiles` | `INSERT` — returns `201 Created` with the newly created profile and generated ID. |
| PUT | `/api/profiles/:id` | `UPDATE` by ID — returns `200 OK` with the updated profile (keeps `id` and `created_at` unchanged). |
| DELETE | `/api/profiles/:id` | `DELETE` by ID — returns `204 No Content` with an empty body. |

## Database Schema (`profiles`)
| Column | Data Type | Constraint / Default |
| --- | --- | --- |
| `id` | `SERIAL` | `PRIMARY KEY` |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `email` | `VARCHAR(150)` | `UNIQUE NOT NULL` |
| `professional_title` | `VARCHAR(100)` | `NOT NULL` |
| `bio` | `TEXT` | Optional (nullable) |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |

## Postman Test Results
| # | Request | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| 1 | `GET /api/profiles` | 200 OK, 3 profiles | 200 OK, 3 seed profiles returned | Pass |
| 2 | `GET /api/profiles?title=developer` | 200 OK, 2 profiles | 200 OK, Backend & Frontend Developer | Pass |
| 3 | `GET /api/profiles?title=nonexistent` | 200 OK, `[]` | 200 OK, `[]` | Pass |
| 4 | `POST /api/profiles` (Dana) | 201 Created, new ID | 201 Created, `id: 4`, `bio: null` | Pass |
| 5 | Restart server + `GET /api/profiles/4` | 200 OK, same profile | 200 OK, Dana persists in DB (4 rows) | Pass |
| 6 | `PUT /api/profiles/:id` (`Data Engineer`) | 200 OK, updated title | 200 OK, updated in API & pgAdmin (`id: 7`) | Pass |
| 7 | `POST /api/profiles` (duplicate email) | 409 Conflict | 409 Conflict, `Email already exists` | Pass |
| 8 | `POST /api/profiles` (missing `name`) | 400 Bad Request | 400 Bad Request, `name is required` | Pass |
| 9 | `DELETE /api/profiles/:id` | 204 No Content | 204 No Content, 3 seed rows left in DB | Pass |
| 10 | `GET /api/profiles/4` after `DELETE` | 404 Not Found | 404 Not Found, `Profile not found` | Pass |

*Note on IDs:* In the first test run, Dana was created with `id = 4` and deleted. When repeating the `POST → PUT → DELETE` sequence for pgAdmin confirmation screenshots, PostgreSQL assigned `id = 7` because `SERIAL` sequences do not reset after deletions.

## Screenshots

### 5.1. Database verification — `SELECT * FROM profiles ORDER BY id` (3 seed rows)
![DB Seed](screen/01_db_seed.png)

### 5.2. Server startup and PostgreSQL connection (`node app.js`)
![Server Startup](screen/02_server_start.png)

### 5.3. `GET /api/profiles` (`200 OK` — 3 seed profiles)
![GET All](screen/03_get_all.png)

### 5.4. `GET /api/profiles?title=developer` (`200 OK` — 2 developer profiles)
![GET Filter Developer](screen/04_get_filter_developer.png)

### 5.5. `GET /api/profiles?title=nonexistent` (`200 OK` — empty array `[]`)
![GET Filter Nonexistent](screen/05_get_filter_nonexistent.png)

### 5.6. `POST /api/profiles` — Create Dana (`201 Created`, `id: 4`)
![POST Dana](screen/06_post_dana_id4.png)

### 5.7. `GET /api/profiles/4` after server restart (`200 OK` — persistence verified)
![GET After Restart](screen/07_get_id4_after_restart.png)

### 5.8. pgAdmin verification after `POST` (4 rows in `profiles`)
![DB After POST](screen/08_db_after_post_4rows.png)

### 5.9. `PUT /api/profiles/4` — Update title to `Data Engineer` (`200 OK`)
![PUT id 4](screen/09_put_id4_data_engineer.png)

### 5.10. Repeat run: `POST /api/profiles` — Create Dana (`201 Created`, `id: 7`)
![Repeat POST Dana](screen/10_repeat_post_dana_id7.png)

### 5.11. Repeat run: `PUT /api/profiles/7` — Update title to `Data Engineer` (`200 OK`)
![Repeat PUT id 7](screen/11_repeat_put_id7_data_engineer.png)

### 5.12. pgAdmin verification after `PUT` (`id: 7` updated to `Data Engineer`)
![DB After PUT](screen/12_db_after_put_id7.png)

### 5.13. `DELETE /api/profiles/7` (`204 No Content`)
![DELETE id 7](screen/13_delete_id7_204.png)

### 5.14. pgAdmin verification after `DELETE` (3 original seed rows remain)
![DB After DELETE](screen/14_db_after_delete_3rows.png)

### 5.15. Duplicate email test — `POST /api/profiles` (`409 Conflict`)
![Duplicate Email 409](screen/15_post_duplicate_email_409.png)

### 5.16. Missing required field test — `POST /api/profiles` without `name` (`400 Bad Request`)
![Missing Name 400](screen/16_post_missing_name_400.png)

### 5.17. First run: `DELETE /api/profiles/4` (`204 No Content`)
![DELETE id 4](screen/17_delete_id4_204.png)

### 5.18. `GET /api/profiles/4` after `DELETE` (`404 Not Found`)
![GET After DELETE 404](screen/18_get_id4_after_delete_404.png)

## Reflection
Moving from an in-memory array to PostgreSQL solved the persistence problem: restarting the Node.js server no longer erases saved profiles because all records are stored on disk inside the `portfolio_db` database. Keeping the MVC structure made this migration straightforward, as only the model layer (`models/profile.model.js`) and database configuration (`config/db.js`) needed to change from array operations to parameterized SQL queries.

One issue I resolved during testing was duplicate email error handling. Initially, repeating a `POST` request with an existing email (`dana@example.com`) returned `500 Internal Server Error` because PostgreSQL's unique constraint violation (error code `23505`) was caught by the generic error handler. I fixed this by explicitly checking `err.code === '23505'` in `middleware/errors.js` and returning a clear `409 Conflict` JSON response.

## AI Usage Acknowledgment
Gemini was used as a study and debugging assistant to troubleshoot PostgreSQL connection setup, resolve the `23505` duplicate email error handling issue, verify Postman test coverage, and structure this README.