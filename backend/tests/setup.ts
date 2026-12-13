import "dotenv/config";

if (!process.env.TEST_DATABASE_URL) {
  throw new Error("TEST_DATABASE_URL must be configured for tests");
}

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
