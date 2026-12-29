/**
 * The branded HTML layout for the website's emails: the JTH logo, a brass
 * rule, sections of label and value rows, and a navy footer with contact
 * details.
 *
 * Email clients ignore stylesheets and most modern CSS, so this is tables
 * with inline styles, 600px wide, and web-safe fonts. Every string passed in
 * is plain text and is escaped here, because some of it (names, phone
 * numbers) is typed by whoever fills in the form.
 */

import { WORKSHOP } from './workshop'

const SITE = 'https://jthltd.co.uk'
const LOGO = `${SITE}/logo.png` // 600x170 PNG; SVG and WebP are not safe in email

const C = {
  paper: '#F4F3F0',
  line: '#DAD8D3',
  rowLine: '#EFEFF0',
  ink: '#0D1F2D',
  body: '#414349',
  muted: '#74757A',
  navy: '#142C44',
  navyText: '#C4D0DC',
  brass: '#9C7C38',
  brassLight: '#C2A264',
}

const SANS = "Helvetica, Arial, sans-serif"
const SERIF = "Georgia, 'Times New Roman', serif"

export type EmailRow = {
  label: string
  value?: string
  /** 'total' is bold; 'grand' is the navy band for the final figure */
  emphasis?: 'total' | 'grand'
  /** Shown as a list item in the plain-text version */
  bullet?: boolean
}

export type EmailSection = { title: string; rows: EmailRow[]; note?: string }

export type EmailContent = {
  /** The preview line inboxes show next to the subject */
  preheader: string
  heading: string
  intro: string[]
  sections: EmailSection[]
  outro?: string[]
  smallPrint?: string
}

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, c =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;'
  )
}

function para(text: string, size = 15, color = C.body): string {
  return `<p style="margin:0 0 14px;font-family:${SANS};font-size:${size}px;line-height:1.55;color:${color};">${esc(text)}</p>`
}

function row(r: EmailRow): string {
  if (r.emphasis === 'grand') {
    return `<tr>
      <td style="padding:12px 14px;background:${C.navy};font-family:${SANS};font-size:16px;font-weight:bold;color:#FFFFFF;">${esc(r.label)}</td>
      <td align="right" style="padding:12px 14px;background:${C.navy};font-family:${SANS};font-size:18px;font-weight:bold;color:#FFFFFF;white-space:nowrap;">${esc(r.value ?? '')}</td>
    </tr>`
  }
  const weight = r.emphasis === 'total' ? 'bold' : 'normal'
  const labelColor = r.emphasis === 'total' ? C.ink : C.body
  return `<tr>
    <td style="padding:9px 0;border-bottom:1px solid ${C.rowLine};font-family:${SANS};font-size:14px;font-weight:${weight};color:${labelColor};">${esc(r.label)}</td>
    <td align="right" style="padding:9px 0 9px 16px;border-bottom:1px solid ${C.rowLine};font-family:${SANS};font-size:14px;font-weight:${weight};color:${C.ink};">${esc(r.value ?? '')}</td>
  </tr>`
}

function section(s: EmailSection): string {
  const rows = s.rows.map(row).join('')
  const note = s.note
    ? `<p style="margin:10px 0 0;font-family:${SANS};font-size:14px;font-style:italic;color:${C.muted};">${esc(s.note)}</p>`
    : ''
  return `<tr><td style="padding:24px 32px 0;">
    <p style="margin:0 0 8px;font-family:${SANS};font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${C.brass};">${esc(s.title)}</p>
    ${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>` : ''}
    ${note}
  </td></tr>`
}

/** The email as HTML, in the JTH layout. */
export function brandedEmailHtml(c: EmailContent): string {
  const address = [WORKSHOP.street, WORKSHOP.village, WORKSHOP.postTown, `${WORKSHOP.county} ${WORKSHOP.postcode}`].join(', ')
  const outro = c.outro?.length
    ? `<tr><td style="padding:24px 32px 0;">${c.outro.map(t => para(t)).join('')}</td></tr>`
    : ''
  const smallPrint = c.smallPrint
    ? `<tr><td style="padding:16px 32px 0;">${para(c.smallPrint, 12, C.muted)}</td></tr>`
    : ''

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(c.heading)}</title>
</head>
<body style="margin:0;padding:0;background:${C.paper};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(c.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.paper};">
<tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border:1px solid ${C.line};">
    <tr><td style="padding:26px 32px 22px;">
      <a href="${SITE}" style="text-decoration:none;"><img src="${LOGO}" width="200" height="57" alt="J Taylor Horseboxes" style="display:block;border:0;width:200px;height:auto;"></a>
    </td></tr>
    <tr><td style="height:4px;line-height:4px;font-size:0;background:${C.brass};">&nbsp;</td></tr>
    <tr><td style="padding:30px 32px 0;">
      <h1 style="margin:0 0 16px;font-family:${SERIF};font-size:26px;font-weight:normal;line-height:1.25;color:${C.ink};">${esc(c.heading)}</h1>
      ${c.intro.map(t => para(t)).join('')}
    </td></tr>
    ${c.sections.map(section).join('')}
    ${outro}
    ${smallPrint}
    <tr><td style="padding:32px 0 0;"></td></tr>
    <tr><td style="padding:24px 32px;background:${C.navy};">
      <p style="margin:0 0 6px;font-family:${SERIF};font-size:16px;color:#FFFFFF;">J Taylor Horseboxes</p>
      <p style="margin:0 0 10px;font-family:${SANS};font-size:13px;line-height:1.5;color:${C.navyText};">${esc(address)}</p>
      <p style="margin:0;font-family:${SANS};font-size:13px;line-height:1.5;color:${C.navyText};">
        <a href="tel:+441603552109" style="color:${C.brassLight};text-decoration:none;">01603 552109</a>
        &nbsp;&middot;&nbsp;
        <a href="mailto:sales@jthltd.co.uk" style="color:${C.brassLight};text-decoration:none;">sales@jthltd.co.uk</a>
        &nbsp;&middot;&nbsp;
        <a href="${SITE}" style="color:${C.brassLight};text-decoration:none;">jthltd.co.uk</a>
      </p>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`
}

/** The same content as plain text, for mail apps that do not show HTML. */
export function brandedEmailText(c: EmailContent, signOff?: string): string {
  const out: string[] = [...c.intro.flatMap(t => [t, ''])]
  for (const s of c.sections) {
    out.push(s.title.toUpperCase())
    for (const r of s.rows) {
      const line = r.value ? `${r.label}: ${r.value}` : r.label
      out.push(r.bullet ? `- ${line}` : line)
    }
    if (s.note) out.push(s.note)
    out.push('')
  }
  for (const t of c.outro ?? []) out.push(t, '')
  if (c.smallPrint) out.push(c.smallPrint, '')
  if (signOff) out.push(signOff)
  return out.join('\n').trimEnd()
}
