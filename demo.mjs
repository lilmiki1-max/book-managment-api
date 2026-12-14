const BASE_URL = "http://localhost:3000";

async function req(method, path, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  const res = await fetch(`${BASE_URL}${path}`, options);
  const text = await res.text();
  const parsed = text ? JSON.parse(text) : null;
  console.log(`${method} ${path} -> ${res.status}`, res.headers.get("location") ?? "", parsed);
}

await req("GET", "/health");
await req("GET", "/books");
await req("GET", "/books?genre=fiction");

// Create -> Read -> Patch -> Delete -> 404
await req("POST", "/books", {
  title: "Things Fall Apart",
  author: "Chinua Achebe",
  genre: "Fiction"
});
await req("GET", "/books/4");
await req("PUT", "/books/4", {
  title: "Things Fall Apart",
  author: "Chinua Achebe",
  genre: "Classic"
});
await req("PATCH", "/books/4", { genre: "Classic Fiction" });
await req("DELETE", "/books/4");
await req("GET", "/books/4");

// 400 and 404 checks
await req("GET", "/books/not-a-number");
await req("GET", "/books?genre=");
await req("POST", "/books", '{"title": broken json');
await req("GET", "/nonexistent-route");