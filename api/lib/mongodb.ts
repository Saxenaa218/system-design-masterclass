import { Collection, MongoClient, ObjectId } from 'mongodb';
import type { AuthenticatedUser, ServerEnvironment } from './auth';

interface UserDocument {
  _id: ObjectId;
  googleId: string;
  email: string;
  name: string;
  picture?: string;
  createdAt: Date;
  lastLoginAt: Date;
}

declare global {
  // This cache lets a warm serverless invocation reuse the driver's connection pool.
  // eslint-disable-next-line no-var
  var __systemDesignMongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var __systemDesignMongoIndexesPromise: Promise<void> | undefined;
}

const getUsers = async (environment: ServerEnvironment) => {
  const uri = environment.MONGODB_URI;
  if (!uri) throw new Error('MongoDB is not configured. Add MONGODB_URI to your environment.');

  if (!globalThis.__systemDesignMongoClientPromise) {
    globalThis.__systemDesignMongoClientPromise = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5_000
    }).connect();
  }

  const client = await globalThis.__systemDesignMongoClientPromise;
  const users = client.db(environment.MONGODB_DB || 'system_design').collection<UserDocument>(
    environment.MONGODB_USERS_COLLECTION || 'users'
  );

  if (!globalThis.__systemDesignMongoIndexesPromise) {
    globalThis.__systemDesignMongoIndexesPromise = users.createIndex({ googleId: 1 }, { unique: true }).then(() => undefined);
  }
  await globalThis.__systemDesignMongoIndexesPromise;
  return users;
};

export const upsertGoogleUser = async (
  profile: { googleId: string; email: string; name: string; picture?: string },
  environment: ServerEnvironment
): Promise<AuthenticatedUser> => {
  const users = await getUsers(environment);
  const now = new Date();
  await users.updateOne(
    { googleId: profile.googleId },
    {
      $set: { email: profile.email, name: profile.name, ...(profile.picture ? { picture: profile.picture } : {}), lastLoginAt: now },
      $setOnInsert: { createdAt: now }
    },
    { upsert: true }
  );

  const user = await users.findOne({ googleId: profile.googleId });
  if (!user) throw new Error('Unable to load the signed-in user.');

  return {
    id: user._id.toHexString(),
    email: user.email,
    name: user.name,
    ...(user.picture ? { picture: user.picture } : {})
  };
};
