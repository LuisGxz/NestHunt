/**
 * Mongoose connection helper, serverless-safe.
 *
 * On Vercel each invocation may reuse a warm Lambda, so we cache the connection
 * promise on `globalThis` to avoid opening a new pool on every request (which
 * would exhaust Atlas M0's connection limit). This is the standard Next.js +
 * Mongoose pattern.
 */
import mongoose from "mongoose";
import { env } from "./env";
// Side-effect imports: ensure all schemas are registered before any populate()
// runs (otherwise Mongoose throws MissingSchemaError for refs like "User").
import "@/server/models/user.model";
import "@/server/models/property.model";
import "@/server/models/favorite.model";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as unknown as {
  _mongoose?: MongooseCache;
};

const cache: MongooseCache =
  globalForMongoose._mongoose ?? { conn: null, promise: null };
globalForMongoose._mongoose = cache;

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    mongoose.set("strictQuery", true);
    cache.promise = mongoose.connect(env().MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}
