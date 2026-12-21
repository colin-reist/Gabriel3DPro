import { drizzle } from 'drizzle-orm/mysql2'
import type { MySql2Database } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import * as schema from '../database/schema'

export { schema }

let db: MySql2Database<typeof schema> | undefined

// Connexion unique à la base, créée au premier appel.
// L'adresse vient de la variable d'environnement NUXT_DATABASE_URL (fichier .env en local).
export function useDb(): MySql2Database<typeof schema> {
  if (!db) {
    const { databaseUrl } = useRuntimeConfig()
    if (!databaseUrl) {
      throw createError({ statusCode: 500, statusMessage: 'NUXT_DATABASE_URL n\'est pas configurée' })
    }
    const pool = mysql.createPool({ uri: databaseUrl, connectionLimit: 5, charset: 'utf8mb4' })
    db = drizzle({ client: pool, schema, mode: 'default' })
  }
  return db
}
