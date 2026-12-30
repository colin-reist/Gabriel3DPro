// Mise en page des e-mails : une seule description du contenu donne la version HTML et la version texte.
// Les messageries lisent mal le CSS moderne (flex, variables, feuilles externes) :
// d'où les tableaux et les styles écrits sur chaque élément. Couleurs reprises de main.css.

export interface MailContent {
  /** Aperçu affiché à côté de l'objet dans la boîte de réception */
  preview: string
  title: string
  intro: string[]
  items?: { label: string, detail?: string, value: string }[]
  totals?: { label: string, value: string, strong?: boolean }[]
  sections?: { title: string, rows?: [label: string, value: string][], text?: string }[]
  /** Bouton ; sans adresse, la phrase de remplacement est affichée */
  action?: { label: string, url?: string, fallback: string }
  note?: string
}

const COLOR = {
  text: '#22252A',
  muted: '#555C65',
  line: '#D3D7DC',
  page: '#ECEEF0',
  header: '#22252A',
  bronze: '#B07A1E',
  button: '#9A6A18'
}
const FONT = 'font-family:Barlow,Arial,Helvetica,sans-serif'
const TITLE_FONT = 'font-family:\'Barlow Condensed\',\'Arial Narrow\',Arial,sans-serif'

// Logo blanc sur graphite, joint à l'e-mail : les messageries n'affichent pas le SVG
// et bloquent souvent les images hébergées ailleurs.
const LOGO_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAFgAAAAvBAMAAACVnBB+AAAAMFBMVEX////+/v79/f38/Pz6+vrw8PHe39+4ubqDhYhVWFw5PEAqLTIlKC0kJywjJisiJSobeNBnAAAC+UlEQVR42pWVMUwTcRjF3/XaRqPAkXMwBqFyxk259kxcURpYu2gdSUyEUYNoq4uDaQMOjiVUE5wsaMRNUSODidF4vcM4WlMYTByoPSVGhOs9h/Zqaw5z/KfLl19evv/7vv870OuYs45XOQDPU3a8qp4wj5c9JQR6FB2786foW5ldHy2/sMBvq/7gKvDj1f5WmDvBLHYXrdVPagv7ea2y6glXPmgvtQ5rA1afe1lD6ZH7DABAsE3W0LpmzFfnBu+/PtTVkBVj80XxVKKyEQHQMqB1k0tXAYzlc4m9NknWDG5lE8DINGtF8i/s6NzOjULpjyI8NZ/Sq2SpysIViFENwdQiS+VW5aVJBGIAFAnjeZLkVnYQmgTIKpLTTWVHt5/nElAi9VtHEZ56ZL6fuQIxWndeQyj1EG631QcQhyR3KnHgRm1zFPGIe/mjgxgXCNDQ7Hum0vtsTu5YBQD58MrIUK8hR/Tb4gkTAAKqEZ4YRtOEUHohAyEGCBqC6YVsAhifzSWgSYAiYSxPotYwQVGRzM+MQlZUJGcLExBjUYSnlibrH+ll6lWQhboJgoZQej4DhNILWbiC4wu5BDB2l7ZBCs+L755oFbfV5JBjKp1v59xWB8zwrV5DHlaLigQgg+CZ5lbFEb5TfgrEm7acVHHdoW2QJMVnh8Sn2q9NAJCPvRm5oA5snOl4vN1n1Q0vVq7Ftr/sO+K+iqVJiNG6CalFkuTvDBADoESQzLeMGI7OrWwCmqxiZJpOkWSpli+MQu6PNUz4C5PrJguTQCi1yPUySTr22fR8BsBY3u22CdPRuZVN1reQJFm+hPN27mK7LN1FKpW5zFK5GUiX43t0vmiXbcKsGU1ZkuZN7aCt/yNLsvGsAlEr1hYz36FVtR2jQGqtSjwtoNtfyEiwugW/iSQdsA74ji/0W9Ka72BUvVPbE+4U2u/7/zawG1gIeNI7wKLkH4YQ8f9PqfV89T0UQYj6/7Uh2O3fZ2FFwi583hXsuXS7g4OebGTdE/4DGoQXEQ9AdPsAAAAASUVORK5CYII='

/** Le contenu vient des formulaires publics : rien ne doit être interprété comme du HTML */
function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
const multiline = (text: string) => escapeHtml(text).replace(/\r?\n/g, '<br>')

const table = (content: string, style = '') =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${style}">${content}</table>`

const paragraph = (text: string, style = '') =>
  `<p style="margin:0 0 16px;${FONT};font-size:16px;line-height:24px;color:${COLOR.text};${style}">${multiline(text)}</p>`

const heading = (text: string) =>
  `<h2 style="margin:32px 0 8px;${TITLE_FONT};font-size:22px;line-height:28px;font-weight:700;color:${COLOR.text}">${escapeHtml(text)}</h2>`

function itemsHtml({ items = [], totals = [] }: MailContent) {
  if (!items.length && !totals.length) return ''
  const cell = `${FONT};font-size:16px;line-height:24px;vertical-align:top`
  const rows = items.map(i => `<tr>
<td style="${cell};padding:12px 16px 12px 0;border-bottom:1px solid ${COLOR.line};color:${COLOR.text};word-break:break-word">${escapeHtml(i.label)}${i.detail ? `<br><span style="font-size:14px;line-height:20px;color:${COLOR.muted}">${escapeHtml(i.detail)}</span>` : ''}</td>
<td align="right" style="${cell};padding:12px 0;border-bottom:1px solid ${COLOR.line};color:${COLOR.text};white-space:nowrap">${escapeHtml(i.value)}</td>
</tr>`)
  const sums = totals.map((t) => {
    const style = t.strong
      ? `${cell};font-size:20px;line-height:28px;font-weight:700;color:${COLOR.text};padding-top:12px`
      : `${cell};color:${COLOR.muted};padding-top:12px`
    return `<tr><td style="${style};padding-right:16px">${escapeHtml(t.label)}</td><td align="right" style="${style};white-space:nowrap">${escapeHtml(t.value)}</td></tr>`
  })
  return table([...rows, ...sums].join('\n'), 'margin-top:24px')
}

function sectionHtml({ title, rows = [], text }: NonNullable<MailContent['sections']>[number]) {
  const cell = `${FONT};font-size:16px;line-height:24px;padding:4px 0;vertical-align:top`
  const lines = rows.map(([label, value]) =>
    `<tr><td width="112" style="${cell};padding-right:16px;color:${COLOR.muted}">${escapeHtml(label)}</td><td style="${cell};color:${COLOR.text};word-break:break-word">${multiline(value)}</td></tr>`)
  return heading(title)
    + (lines.length ? table(lines.join('\n'), 'table-layout:fixed') : '')
    + (text ? paragraph(text, 'word-break:break-word') : '')
}

function actionHtml(action: NonNullable<MailContent['action']>) {
  if (!action.url) return paragraph(action.fallback, 'margin-top:32px')
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:32px"><tr><td bgcolor="${COLOR.button}" style="border-radius:6px">
<a href="${escapeHtml(action.url)}" style="display:inline-block;padding:12px 24px;${FONT};font-size:16px;line-height:24px;font-weight:600;color:#FFFFFF;text-decoration:none">${escapeHtml(action.label)}</a>
</td></tr></table>`
}

function renderHtml(mail: MailContent) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(mail.title)}</title>
<style>@media (max-width: 480px) { .pad { padding-left: 20px !important; padding-right: 20px !important; } .page { padding: 0 !important; } }</style>
</head>
<body style="margin:0;padding:0;background-color:${COLOR.page}">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(mail.preview)}</div>
${table(`<tr><td align="center" class="page" style="padding:32px 16px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
${table(`<tr><td class="pad" bgcolor="${COLOR.header}" style="padding:20px 32px;background-color:${COLOR.header}">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="padding-right:12px"><img src="cid:logo" width="44" height="24" alt="" style="display:block;border:0"></td>
<td style="${TITLE_FONT};font-size:22px;line-height:24px;font-weight:700;color:#FFFFFF">Gabriel Ferrara 3DPro</td>
</tr></table>
</td></tr>
<tr><td height="6" bgcolor="${COLOR.bronze}" style="height:6px;line-height:6px;font-size:0;background-color:${COLOR.bronze}">&nbsp;</td></tr>
<tr><td class="pad" bgcolor="#FFFFFF" style="padding:32px 32px 40px;background-color:#FFFFFF">
<h1 style="margin:0 0 16px;${TITLE_FONT};font-size:32px;line-height:36px;font-weight:700;color:${COLOR.text}">${escapeHtml(mail.title)}</h1>
${mail.intro.map(text => paragraph(text)).join('\n')}
${itemsHtml(mail)}
${(mail.sections ?? []).map(sectionHtml).join('\n')}
${mail.action ? actionHtml(mail.action) : ''}
${mail.note ? `<p style="margin:32px 0 0;padding-top:16px;border-top:1px solid ${COLOR.line};${FONT};font-size:14px;line-height:20px;color:${COLOR.muted}">${multiline(mail.note)}</p>` : ''}
</td></tr>`, 'max-width:600px')}
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>`, `background-color:${COLOR.page}`)}
</body>
</html>`
}

function renderText(mail: MailContent) {
  const blocks = [
    mail.title,
    ...mail.intro,
    mail.items?.map(i => `- ${i.label}${i.detail ? ` (${i.detail})` : ''} : ${i.value}`).join('\n'),
    mail.totals?.map(t => `${t.label} : ${t.value}`).join('\n'),
    ...(mail.sections ?? []).map(({ title, rows = [], text }) =>
      [title.toUpperCase(), ...rows.map(([label, value]) => `${label} : ${value}`), text].filter(Boolean).join('\n')),
    mail.action && (mail.action.url ? `${mail.action.label} : ${mail.action.url}` : mail.action.fallback),
    mail.note,
    'Gabriel Ferrara 3DPro'
  ]
  return blocks.filter(Boolean).join('\n\n')
}

/** Coordonnées du client dans les e-mails de Gabriel */
export function contactRows(name: string, email: string, phone: string | null) {
  const rows: [string, string][] = [['Nom', name], ['E-mail', email]]
  if (phone) rows.push(['Téléphone', phone])
  return rows
}

/** Versions HTML et texte d'un e-mail, avec le logo joint */
export function renderMail(mail: MailContent) {
  return {
    html: renderHtml(mail),
    text: renderText(mail),
    attachments: [{
      filename: 'logo.png',
      content: Buffer.from(LOGO_PNG, 'base64'),
      cid: 'logo',
      contentDisposition: 'inline' as const
    }]
  }
}
