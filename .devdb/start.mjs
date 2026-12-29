import EmbeddedPostgres from "embedded-postgres";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "postgres",
  password: "postgres",
  port: 5432,
  persistent: true,
});

async function main() {
  const alreadyInitialised = fs.existsSync(path.join(dataDir, "PG_VERSION"));
  if (!alreadyInitialised) {
    console.log("Initializing (first run only)...");
    await pg.initialise();
  } else {
    console.log("Data directory already initialized, skipping initialise().");
  }
  console.log("Starting Postgres...");
  await pg.start();
  console.log("Creating database 'placivo' if it doesn't exist...");
  try {
    await pg.createDatabase("placivo");
    console.log("Database 'placivo' created.");
  } catch (e) {
    console.log("createDatabase said:", e.message);
  }
  console.log("READY on localhost:5432 (user=postgres password=postgres db=placivo)");
}

main().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
