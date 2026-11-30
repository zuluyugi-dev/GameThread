import "server-only"

import { MongoClient, type Document, type Db } from "mongodb"

export interface AtlasUserRecord extends Document {
  id: string
  username: string
  usernameLower: string
  email: string
  emailLower: string
  passwordHash: string
  role: "User"
  tier: "Free"
  status: "Active"
  createdAt: Date
  savedGames: string[]
}

export interface AtlasSessionRecord extends Document {
  _id: string
  userId: string
  expiresAt: Date
  createdAt: Date
}

export interface AuthRateRecord extends Document {
  _id: string
  count: number
  expiresAt: Date
}

type MongoGlobals = typeof globalThis & {
  __veraMongoClientPromise?: Promise<MongoClient>
  __veraMongoIndexesPromise?: Promise<void>
}

const mongoGlobals = globalThis as MongoGlobals

function getClientPromise() {
  if (!mongoGlobals.__veraMongoClientPromise) {
    // Integration fixtures can only connect to a temporary loopback MongoDB in development.
    const fixturePort = process.env.VERA_TEST_MONGO_PORT
    if (fixturePort && process.env.NODE_ENV === "development") {
      const port = Number(fixturePort)
      if (!/^\d+$/.test(fixturePort) || !Number.isInteger(port) || port < 1 || port > 65535 || !/^vera_test_[a-z0-9_]+$/.test(process.env.MONGODB_DATABASE ?? "")) {
        throw new Error("Invalid isolated MongoDB fixture configuration.")
      }
      const fixturePromise = new MongoClient(`mongodb://127.0.0.1:${port}/?directConnection=true`, {
        serverSelectionTimeoutMS: 3000,
      }).connect()
      mongoGlobals.__veraMongoClientPromise = fixturePromise
      void fixturePromise.catch(() => {
        if (mongoGlobals.__veraMongoClientPromise === fixturePromise) delete mongoGlobals.__veraMongoClientPromise
      })
      return fixturePromise
    }
    const host = process.env.MONGODB_HOST
    const username = process.env.MONGODB_USERNAME
    const password = process.env.MONGODB_PASSWORD

    if (!host || !username || !password || !/^[a-z0-9.-]+$/i.test(host)) {
      throw new Error("MongoDB Atlas is not configured. Check the server environment variables.")
    }

    const uri = `mongodb+srv://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}/?retryWrites=true&w=majority&appName=Cluster0`
    const clientPromise = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 10000,
    }).connect()
    mongoGlobals.__veraMongoClientPromise = clientPromise
    void clientPromise.catch(() => {
      if (mongoGlobals.__veraMongoClientPromise === clientPromise) {
        delete mongoGlobals.__veraMongoClientPromise
      }
    })
  }

  return mongoGlobals.__veraMongoClientPromise
}

export async function getAppDatabase(): Promise<Db> {
  const databaseName = process.env.MONGODB_DATABASE
  if (!databaseName || !/^[a-zA-Z0-9_-]+$/.test(databaseName)) {
    throw new Error("MongoDB database name is missing or invalid.")
  }

  const database = (await getClientPromise()).db(databaseName)
  if (!mongoGlobals.__veraMongoIndexesPromise) {
    const indexesPromise = Promise.all([
      database.collection<AtlasUserRecord>("users").createIndex(
        { emailLower: 1 },
        { unique: true, name: "unique_email" },
      ),
      database.collection<AtlasUserRecord>("users").createIndex(
        { usernameLower: 1 },
        { unique: true, name: "unique_username" },
      ),
      database.collection<AtlasSessionRecord>("sessions").createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: "expire_sessions" },
      ),
      database.collection<AuthRateRecord>("auth_rate_limits").createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: "expire_auth_rate_limits" },
      ),
      database.collection<AtlasUserRecord>("users").createIndex({ id: 1 }, { name: "user_id_lookup" }),
    ]).then(() => undefined)
    mongoGlobals.__veraMongoIndexesPromise = indexesPromise
    void indexesPromise.catch(() => {
      if (mongoGlobals.__veraMongoIndexesPromise === indexesPromise) {
        delete mongoGlobals.__veraMongoIndexesPromise
      }
    })
  }

  await mongoGlobals.__veraMongoIndexesPromise
  return database
}
