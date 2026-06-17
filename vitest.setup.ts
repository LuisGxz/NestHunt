// Test-only environment so env()/jwt have a valid secret without a real .env.
process.env.JWT_SECRET =
  process.env.JWT_SECRET ?? "test-secret-test-secret-test-secret-0123456789";
process.env.MONGODB_URI =
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/nesthunt-test";
process.env.NEXT_PUBLIC_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
