import { createTransport } from 'nodemailer'
import { eq } from 'drizzle-orm'
import type { Transporter } from 'nodemailer'

// Envoi d'e-mails par SMTP (boîte Infomaniak ou autre), réglé par les variables NUXT_SMTP_… du .env.
// Tant que le SMTP n'est pas configuré, les e-mails sont simplement écrits dans la console :
// le reste du site fonctionne normalement.

let transporter: Transporter | undefined

function getTransporter() {
  const { smtp } = useRuntimeConfig()
  if (!smtp.host) return undefined
  transporter ??= createTransport({
    host: smtp.host,
    port: Number(smtp.port) || 465,
    secure: (Number(smtp.port) || 465) === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined
  })
  return transporter
}

export interface Mail {
  to: string
  subject: string
  text: string
  replyTo?: string
}

/** Envoie un e-mail ; une erreur est journalisée mais ne fait jamais échouer la requête */
export async function sendMail(mail: Mail) {
  const transport = getTransporter()
  if (!transport) {
    console.info(`[mail] SMTP non configuré, e-mail non envoyé à ${mail.to} : « ${mail.subject} »`)
    return false
  }
  try {
    await transport.sendMail({ from: useRuntimeConfig().smtp.from || useRuntimeConfig().smtp.user, ...mail })
    return true
  } catch (error) {
    console.error(`[mail] Échec de l'envoi à ${mail.to} :`, error)
    return false
  }
}

/** Adresse de Gabriel, tirée des réglages de la boutique */
export async function shopEmail() {
  const [row] = await useDb().select({ value: schema.settings.value }).from(schema.settings)
    .where(eq(schema.settings.key, 'shop.email')).limit(1)
  return row?.value || undefined
}
