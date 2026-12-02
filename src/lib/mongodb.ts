import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __nexoraMongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global.__nexoraMongoose ?? {
  conn: null,
  promise: null,
};

if (!global.__nexoraMongoose) {
  global.__nexoraMongoose = cached;
}

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim() ?? "";
  return uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://"))) {
    throw new Error(
      "MONGODB_URI is not configured yet. Add your MongoDB connection URL to .env.local."
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
