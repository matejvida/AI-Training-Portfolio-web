import fs from "node:fs";
import path from "node:path";

/**
 * Deletes the throwaway test database before each run so the app re-seeds it
 * from `data/*.ts`. Content assertions can then rely on the seed data being
 * exactly what's on screen, and a previous run's created/deleted posts never
 * leak into this one.
 *
 * Runs before the web server starts, which is what makes the reset effective -
 * the server seeds on its first database access.
 */
export default function globalSetup(): void {
  const dbPath = path.resolve(process.cwd(), "db", "e2e-test.db");

  for (const suffix of ["", "-wal", "-shm"]) {
    fs.rmSync(`${dbPath}${suffix}`, { force: true });
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}
