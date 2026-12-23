import { eq } from 'drizzle-orm'
import { loginSchema } from '#shared/schemas/product'

// Anti-force brute : 5 essais ratés par adresse IP, puis 15 minutes d'attente
const MAX_FAILURES = 5
const LOCK_MS = 15 * 60 * 1000
const failures = new Map<string, { count: number, until: number }>()

// Hash factice pour que la réponse prenne le même temps si l'e-mail n'existe pas
let dummyHash: string | undefined

export default defineEventHandler(async (event) => {
  const ip = clientIp(event)
  for (const [key, value] of failures) if (value.until <= Date.now()) failures.delete(key)
  const entry = failures.get(ip)
  if (entry && entry.count >= MAX_FAILURES && entry.until > Date.now()) {
    throw createError({ status: 429, statusMessage: 'Trop d\'essais. Réessayez dans 15 minutes.' })
  }

  const { email, password } = await readValidatedBody(event, loginSchema.parse)

  const db = useDb()
  const [user] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.email, email)).limit(1)

  dummyHash ??= await hashPassword('mot-de-passe-factice')
  const valid = await verifyPassword(user?.passwordHash ?? dummyHash, password)

  if (!user || !valid) {
    const count = (entry && entry.until > Date.now() ? entry.count : 0) + 1
    failures.set(ip, { count, until: Date.now() + LOCK_MS })
    throw createError({ status: 401, statusMessage: 'E-mail ou mot de passe incorrect' })
  }

  failures.delete(ip)
  await db.update(schema.adminUsers).set({ lastLoginAt: new Date() }).where(eq(schema.adminUsers.id, user.id))

  await setUserSession(event, {
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  }, {
    maxAge: 60 * 60 * 12 // 12 heures
  })

  return { ok: true }
})
