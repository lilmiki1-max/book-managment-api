import { getPort } from "./config.js";
import { loadSeedBooks } from "./booksStore.js";
import { createApp } from "./app.js";

async function start() {
  try {
    const port = getPort();
    await loadSeedBooks();
    const app = createApp();

    app.listen(port, () => {
      console.log(`Book Management API listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error(`Startup failed: ${err.message}`);
    process.exit(1);
  }
}

start();