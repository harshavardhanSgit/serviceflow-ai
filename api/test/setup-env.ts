// Runs before every e2e test file (see "setupFiles" in jest-e2e.json).
// Tests never run main.ts, so nothing else loads an env file for them.
import { config } from 'dotenv';
import { resolve } from 'path';

// Load api/.env.test. override: its values win over anything already set in the terminal.
config({
  path: resolve(__dirname, '../.env.test'),
  override: true,
  quiet: true,
});

// Safety guard: tests wipe tables, so refuse to run on anything but a test database.
const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error(
    'DATABASE_URL is missing. Create api/.env.test (see api/.env.test.example)',
  );
}

const dbName = new URL(url).pathname.slice(1); // ".../serviceflow_test" -> "serviceflow_test"
if (!dbName.endsWith('_test')) {
  throw new Error(
    `Refusing to run tests on database "${dbName}": its name must end with _test`,
  );
}
