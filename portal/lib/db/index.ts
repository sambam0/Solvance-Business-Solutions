import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { env } from '../env'
import * as authSchema from './auth-schema'
import * as appSchema from './schema'

const schema = { ...authSchema, ...appSchema }

const globalForDb = globalThis as unknown as {
  portalPool?: Pool
  portalPoolUrl?: string
}

function createPool(connectionString: string) {
  return new Pool({
    connectionString,
    max: 10,
    ssl: { rejectUnauthorized: false },
  })
}

export function getPool(connectionString = env.DATABASE_URL) {
  if (!globalForDb.portalPool || globalForDb.portalPoolUrl !== connectionString) {
    if (globalForDb.portalPool) {
      void globalForDb.portalPool.end().catch(() => undefined)
    }
    globalForDb.portalPool = createPool(connectionString)
    globalForDb.portalPoolUrl = connectionString
  }
  return globalForDb.portalPool
}

function makeDb(connectionString?: string) {
  return drizzle(getPool(connectionString), { schema })
}

export const db = new Proxy({} as ReturnType<typeof makeDb>, {
  get(_target, prop, receiver) {
    const instance = makeDb()
    const value = Reflect.get(instance, prop, receiver)
    return typeof value === 'function' ? value.bind(instance) : value
  },
})

export function createDb(connectionString: string) {
  return drizzle(createPool(connectionString), { schema })
}

export type Db = ReturnType<typeof makeDb>
