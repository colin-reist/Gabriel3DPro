// Crée (ou réinitialise) un compte de l'admin, depuis le terminal.
// Usage : npm run admin:create
// Il n'y a volontairement aucune page d'inscription sur le site.
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import { Hash } from '@adonisjs/hash'
import { Scrypt } from '@adonisjs/hash/drivers/scrypt'
import mysql from 'mysql2/promise'

const url = process.env.NUXT_DATABASE_URL
if (!url) {
  console.error('NUXT_DATABASE_URL manque : lancez ce script avec « npm run admin:create » depuis le dossier du projet.')
  process.exit(1)
}

// Sortie qu'on peut rendre muette pendant la saisie du mot de passe
let muted = false
const output = new Writable({
  write(chunk, _enc, cb) {
    if (!muted) process.stdout.write(chunk)
    cb()
  }
})
const rl = createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) })

// File d'attente des lignes saisies : aucune réponse n'est perdue, même collée d'un coup
const lines = []
const waiting = []
rl.on('line', (line) => {
  const resolve = waiting.shift()
  if (resolve) resolve(line)
  else lines.push(line)
})
rl.on('close', () => waiting.splice(0).forEach(resolve => resolve('')))

function ask(question) {
  process.stdout.write(question)
  return lines.length ? Promise.resolve(lines.shift()) : new Promise(resolve => waiting.push(resolve))
}

async function askPassword(question) {
  process.stdout.write(question)
  muted = true
  const answer = await (lines.length ? Promise.resolve(lines.shift()) : new Promise(resolve => waiting.push(resolve)))
  muted = false
  process.stdout.write('\n')
  return answer
}

try {
  const email = (await ask('E-mail : ')).trim().toLowerCase()
  const name = (await ask('Prénom affiché dans l\'admin : ')).trim()
  const roleAnswer = (await ask('Rôle — 1 = gestion (Gabriel), 2 = technique (Colin) [1] : ')).trim()
  const role = roleAnswer === '2' ? 'technique' : 'gestion'

  if (!email.includes('@') || !name) throw new Error('E-mail ou prénom invalide.')

  const password = await askPassword('Mot de passe (12 caractères minimum) : ')
  if (password.length < 12) throw new Error('Mot de passe trop court : 12 caractères minimum.')
  const confirm = await askPassword('Confirmer le mot de passe : ')
  if (password !== confirm) throw new Error('Les deux mots de passe ne correspondent pas.')

  // Même algorithme et mêmes réglages que nuxt-auth-utils (scrypt par défaut)
  const hash = await new Hash(new Scrypt({})).make(password)

  const db = await mysql.createConnection({ uri: url, charset: 'utf8mb4' })
  await db.execute(
    `INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = VALUES(role)`,
    [email, name, hash, role]
  )
  await db.end()
  console.log(`Compte ${email} (${role}) prêt.`)
} catch (error) {
  console.error(`Erreur : ${error.message}`)
  process.exitCode = 1
} finally {
  rl.close()
}
