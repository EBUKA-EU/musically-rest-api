# Musically REST API

A REST API for browsing and managing a music catalog of artists, albums and tracks. It is built with Express 5 and SQLite, and serves a small web interface that uses it.

![The web interface showing AC/DC's albums and the tracks on Let There Be Rock](docs/screenshot.png)

## About this project

This was the final project for INET 5010 at Nova Scotia Community College (NSCC). The task was to build the backend for a finished frontend and an updated database, working out the required endpoints from the frontend code.

| My work | Provided by the course |
|---|---|
| The API: `app.js`, `server.js`, `routers/`, `utils/` | Web pages in `_FrontendStarterFiles/` |
| The tests in `tests/` and the current CI workflow | The Chinook sample database in `database/` |
| | The original grading tests, `.github/workflows/chinook_app.test.js` |

After the course, I used Claude Code to audit the project and implement improvements to error handling, upload safety, validation and tests.

## Features

- Create, read, update and delete artists, albums and tracks
- Search artists by partial name, ignoring case
- Upload album art (JPEG, PNG or GIF, up to 10 MB)
- Validate every create and update request
- Delete an artist's albums and tracks along with the artist
- Explain rejected requests with a JSON error message
- Switch between themes stored in the database

## Tech stack

- Node.js and Express 5
- SQLite through better-sqlite3
- Joi validation through celebrate
- Multer for file uploads
- Node's built-in test runner and GitHub Actions

## Getting started

You need Node.js 22 or newer. The database is included, so there is nothing else to set up.

```bash
git clone https://github.com/EBUKA-EU/musically-rest-api.git
cd musically-rest-api
npm install
npm start
```

Then open <http://localhost:3000>. Use `npm run dev` to restart the server whenever a file changes. The pages load Bootstrap from a CDN, so they need an internet connection.

These optional environment variables change the defaults:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `DB_PATH` | `database/chinook.sqlite` | SQLite database file |
| `UPLOAD_DIR` | `_FrontendStarterFiles/albumart` | Where uploaded album art is stored |

Changes you make in the app are saved to the included database. To go back to the original data, stop the server and run `git restore database/chinook.sqlite`.

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/artists` | List all artists |
| GET | `/api/artists/search/:term` | Search artists by name |
| GET | `/api/artists/:id` | Get an artist |
| GET | `/api/artists/:id/albums` | List an artist's albums |
| POST | `/api/artists` | Create an artist |
| PATCH | `/api/artists/:id` | Update an artist |
| DELETE | `/api/artists/:id` | Delete an artist with their albums and tracks |
| GET | `/api/albums/:id` | Get an album |
| GET | `/api/albums/:id/tracks` | List an album's tracks |
| POST | `/api/albums` | Create an album |
| PATCH | `/api/albums/:id` | Update an album |
| DELETE | `/api/albums/:id` | Delete an album with its tracks |
| POST | `/api/albums/:id/albumart` | Upload album art in the `albumart` form field |
| GET | `/api/tracks/:id` | Get a track |
| POST | `/api/tracks` | Create a track |
| PATCH | `/api/tracks/:id` | Update a track |
| DELETE | `/api/tracks/:id` | Delete a track |
| GET | `/api/mediatypes` | List media types |
| GET | `/api/themes` | List themes |

Required fields when creating a record:

- **Artist:** `Name`
- **Album:** `Title`, `ArtistId`
- **Track:** `Name`, `AlbumId`, `MediaTypeId`, `Milliseconds`

### Example

Create an album:

```http
POST /api/albums
Content-Type: application/json

{ "Title": "Powerage", "ArtistId": 1, "ReleaseYear": 1978 }
```

The response is `201 Created` with the new album's ID:

```json
{ "changes": 1, "lastInsertRowid": 349 }
```

### Status codes

| Code | Meaning |
|---|---|
| 200, 201, 204 | Success |
| 400 | Malformed request, or no album art file |
| 404 | The record (empty response body) or endpoint doesn't exist |
| 413, 415 | The album art is too large, or isn't a supported image type |
| 422 | A field is invalid, or refers to a record that doesn't exist |

## Tests

```bash
npm test
```

The tests send real HTTP requests to the app. Each test file uses its own temporary copy of the database, so running them never changes your data. GitHub Actions runs them on Node 22, 24 and 26.

The original grading tests are kept for reference and aren't part of `npm test`, because they edit source files and their database while running.

## Project structure

```text
app.js                  Express app: middleware, routes and error handling
server.js               Starts the app
routers/                Endpoints for artists, albums, tracks and themes
utils/
  db.js                 Database connection
  schemas.js            Validation rules
  sqlGenerator.js       Builds parameterized INSERT, UPDATE and DELETE statements
  upload.js             Album art upload rules
  errorHandler.js       JSON error responses
tests/                  API tests
database/               SQLite database and an unmodified copy
_FrontendStarterFiles/  Web interface provided by the course
```

## Known limitations

- There is no authentication, so anyone who can reach the server can change data. It is meant to run locally.
- `GET /api/artists` returns every artist at once. This is fine for the few hundred in the sample data, but a larger catalog would need pagination.
- Upload checks use the file type the client reports, not the file's contents.
- Replacing album art leaves the previous image file on disk.
