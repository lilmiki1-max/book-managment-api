import express from "express";
import {
  listBooks,
  getBookById,
  createBook,
  replaceBook,
  patchBook,
  deleteBook
} from "./booksStore.js";

const ALLOWED_FIELDS = ["title", "author", "genre"];

function parseId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const num = Number(rawId);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function validateFields(body, { requireAll }) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }

  if ("id" in body) {
    return { error: "Client-supplied id is not allowed." };
  }

  const keys = Object.keys(body);
  const unknownKeys = keys.filter((k) => !ALLOWED_FIELDS.includes(k));
  if (unknownKeys.length > 0) {
    return { error: `Unsupported fields: ${unknownKeys.join(", ")}` };
  }

  if (requireAll) {
    for (const field of ALLOWED_FIELDS) {
      if (typeof body[field] !== "string" || body[field].trim() === "") {
        return { error: `Field "${field}" is required and must be a non-empty string.` };
      }
    }
    return {
      value: {
        title: body.title.trim(),
        author: body.author.trim(),
        genre: body.genre.trim()
      }
    };
  }

  // PATCH: at least one valid non-empty string field
  const patch = {};
  for (const field of ALLOWED_FIELDS) {
    if (field in body) {
      if (typeof body[field] !== "string" || body[field].trim() === "") {
        return { error: `Field "${field}" must be a non-empty string.` };
      }
      patch[field] = body[field].trim();
    }
  }

  if (Object.keys(patch).length === 0) {
    return { error: "Provide at least one of title, author, or genre to update." };
  }

  return { value: patch };
}

export function createApp() {
  const app = express();
  app.use(express.json());

  // Malformed JSON body handler
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      res.status(400).json({ error: "Malformed JSON in request body." });
      return;
    }
    next(err);
  });

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.get("/books", (req, res) => {
    if ("genre" in req.query) {
      if (typeof req.query.genre !== "string" || req.query.genre.trim() === "") {
        res.status(400).json({ error: "Query parameter \"genre\" must be non-empty." });
        return;
      }
      res.status(200).json(listBooks(req.query.genre.trim()));
      return;
    }

    res.status(200).json(listBooks());
  });

  app.get("/books/:id", (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid book ID." });
      return;
    }

    const book = getBookById(id);
    if (!book) {
      res.status(404).json({ error: "Book not found" });
      return;
    }

    res.status(200).json(book);
  });

  app.post("/books", (req, res) => {
    const { error, value } = validateFields(req.body, { requireAll: true });
    if (error) {
      res.status(400).json({ error });
      return;
    }

    const created = createBook(value);
    res.status(201).location(`/books/${created.id}`).json(created);
  });

  app.put("/books/:id", (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid book ID." });
      return;
    }

    const { error, value } = validateFields(req.body, { requireAll: true });
    if (error) {
      res.status(400).json({ error });
      return;
    }

    const updated = replaceBook(id, value);
    if (!updated) {
      res.status(404).json({ error: "Book not found" });
      return;
    }

    res.status(200).json(updated);
  });

  app.patch("/books/:id", (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid book ID." });
      return;
    }

    const { error, value } = validateFields(req.body, { requireAll: false });
    if (error) {
      res.status(400).json({ error });
      return;
    }

    const updated = patchBook(id, value);
    if (!updated) {
      res.status(404).json({ error: "Book not found" });
      return;
    }

    res.status(200).json(updated);
  });

  app.delete("/books/:id", (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid book ID." });
      return;
    }

    const removed = deleteBook(id);
    if (!removed) {
      res.status(404).json({ error: "Book not found" });
      return;
    }

    res.status(204).send();
  });

  // Unknown routes -> 404 JSON
  app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  // Fallback error handler (no raw stack traces)
  app.use((err, req, res, next) => {
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}