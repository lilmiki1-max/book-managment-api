import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_PATH = path.resolve(__dirname, "..", "books.json");

let books = [];
let nextId = 1;

export async function loadSeedBooks() {
  const raw = await fs.readFile(SEED_PATH, "utf8");
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Seed data must be a non-empty array of books.");
  }

  books = parsed.map((b) => ({
    id: Number(b.id),
    title: String(b.title).trim(),
    author: String(b.author).trim(),
    genre: String(b.genre).trim()
  }));

  const maxId = books.reduce((max, b) => (b.id > max ? b.id : max), 0);
  nextId = maxId + 1;
  return books;
}

export function listBooks(genreFilter) {
  if (genreFilter === undefined) {
    return books;
  }
  const target = genreFilter.toLowerCase();
  return books.filter((b) => b.genre.toLowerCase() === target);
}

export function getBookById(id) {
  return books.find((b) => b.id === id) ?? null;
}

export function createBook({ title, author, genre }) {
  const book = { id: nextId++, title, author, genre };
  books.push(book);
  return book;
}

export function replaceBook(id, { title, author, genre }) {
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  const updated = { id, title, author, genre };
  books[idx] = updated;
  return updated;
}

export function patchBook(id, fields) {
  const book = books.find((b) => b.id === id);
  if (!book) return null;
  if (fields.title !== undefined) book.title = fields.title;
  if (fields.author !== undefined) book.author = fields.author;
  if (fields.genre !== undefined) book.genre = fields.genre;
  return book;
}

export function deleteBook(id) {
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return false;
  books.splice(idx, 1);
  return true;
}