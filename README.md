# Book Management API

A REST API built with Node.js and Express for managing a community library's book catalog in memory, seeded once from `books.json` on startup.

## Project Structure

- `src/config.js` — Reads and validates `PORT` from `process.env.PORT` (defaults to `3000`).
- `src/booksStore.js` — Resolves `books.json` relative to the module file, loads seed data asynchronously with `node:fs/promises`, tracks increasing IDs without reusing deleted ones, and manages in-memory CRUD operations.
- `src/app.js` — Sets up `express.json()`, routes, input validation (`400`), not-found responses (`404`), and safe JSON error handling without stack traces.
- `src/server.js` — Loads seed data at startup and starts the HTTP server.
- `books.json` — Initial seed list of books loaded once when the server starts.
- `.env.example` — Example environment file (`PORT=3000`).
- `demo.mjs` — Node `fetch()` script exercising the API routes, including `400` and `404` cases.

## Setup & Running

1. Install dependencies (generates `node_modules/` and `package-lock.json`):

```bash
npm install
```

2. Optional `.env` setup: copy `.env.example` to `.env` and adjust `PORT` if needed. `.env` is ignored by Git, and the app starts without it using default port `3000`.

3. Start the server:

```bash
npm start
```

Or run in watch mode during development:

```bash
npm run dev
```

4. Run the demo requests in a second terminal while the server is running:

```bash
node demo.mjs
```

## Endpoints

- `GET /health` — Returns `200` with `{ "status": "ok" }`.
- `GET /books` — Returns `200` with all books, or filters by case-insensitive `?genre=...` (`400` if `genre` is empty).
- `GET /books/:id` — Returns `200` with one book, `400` for an invalid ID, or `404` if not found.
- `POST /books` — Validates `title`, `author`, and `genre` (rejects client-supplied `id` and unknown fields), assigns a new ID, sets `Location: /books/:id`, and returns `201` with the created book.
- `PUT /books/:id` — Replaces `title`, `author`, and `genre` after validation and returns `200` (`400` if invalid, `404` if missing).
- `PATCH /books/:id` — Updates one or more of `title`, `author`, or `genre` after validation and returns `200` (`400` if invalid, `404` if missing).
- `DELETE /books/:id` — Removes the book and returns `204` with an empty body (`400` if invalid ID, `404` if missing).

## Core Concepts & Architecture

- **Why the file read is asynchronous (Node runtime & event loop):** In `src/booksStore.js` and `src/server.js`, `await fs.readFile(...)` hands file I/O off without a busy loop so the Node event loop stays free while waiting. A long synchronous loop on the main thread would block incoming requests while running, and independent I/O operations do not guarantee a fixed completion order.
- **What Node provides vs. browser JavaScript:** This backend uses Node built-in modules (`node:fs/promises`, `node:path`) and `process.env` rather than browser-only APIs such as `window` or `localStorage`. It does not use the DOM because it serves JSON over HTTP instead of rendering a browser page.
- **`process.env.PORT`, `process.cwd()`, and module-relative paths:** `process.cwd()` is the directory from which the terminal command was launched, which changes if you start Node from another folder. Resolving `books.json` from `import.meta.url` (`fileURLToPath` + `path.dirname`) in `src/booksStore.js` locates the seed file reliably regardless of working directory.
- **What Express adds:** Express handles `express.json()` body parsing, method-and-path routing (`app.get`, `app.post`, `app.put`, `app.patch`, `app.delete`), route/query parameters (`req.params`, `req.query`), status codes, and centralized JSON error middleware.
- **Why data resets after restart:** `src/booksStore.js` stores runtime mutations in an in-memory `books` array and increments `nextId` without reusing deleted IDs. Changes are not written back to `books.json`, so restarting the server calls `loadSeedBooks()` again and reloads the original file.