import { createTransport } from 'nodemailer'
import type { SendMailOptions, Transporter } from 'nodemailer'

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
    // Un serveur d'e-mails en panne ne doit pas garder des connexions ouvertes pendant des minutes
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined
  })
  return transporter
}

export interface Mail {
  to: string
  subject: string
  text: string
  html?: string
  attachments?: SendMailOptions['attachments']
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
  return (await getShopSettings()).email
}
