import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { z } from 'zod'
import pricingData from '@/data/pricing.json'
import type { PricingConfig } from '@/lib/pricing'
import { WORKSHOP_ADDRESS_LINE, WORKSHOP_DIRECTIONS_URL } from '@/lib/workshop'
import { isBookableDay, isSaturday, localTodayISO, visitDayLabel, visitWhenLabel } from '@/lib/visit'

export const runtime = 'edge'

/**
 * A request to visit the Norfolk workshop, from /book-a-visit.
 *
 * Sales gets an email to call the visitor and confirm; the visitor gets a
 * copy saying that is what will happen. Nothing is stored: like the contact
 * form, the email is the record.
 */

const SALES_EMAIL = 'sales@jthltd.co.uk'

const visitSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Invalid email address').max(200),
  phone: z.string().trim().min(6, 'Phone is required').max(30),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.enum(['morning', 'afternoon']),
  model: z.string().max(60).optional(),
  message: z.string().max(2000).optional(),
  /** The visitor's own date, so "tomorrow" means their tomorrow. */
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  /** Hidden from people; anything typed here came from a bot. */
  website: z.string().optional(),
})

const modelNames = new Map(
  (pricingData as PricingConfig).models.filter((m) => m.active).map((m) => [m.slug, m.name])
)

export async function POST(request: NextRequest) {
  let data: z.infer<typeof visitSchema>
  try {
    data = visitSchema.parse(await request.json())
  } catch (error) {
    return NextResponse.json(
      { error: 'Validation failed', details: error instanceof z.ZodError ? error.issues : undefined },
      { status: 400 }
    )
  }

  // A bot filled the hidden field. Say yes and send nothing.
  if (data.website) return NextResponse.json({ success: true })

  // The visitor's "today" may be a day either side of the server's (time
  // zones, a form left open overnight); anything further off is ignored.
  const serverToday = localTodayISO()
  const today =
    data.today && Math.abs(Date.parse(data.today) - Date.parse(serverToday)) <= 86_400_000
      ? data.today
      : serverToday
  if (!isBookableDay(data.date, today)) {
    return NextResponse.json({ error: 'That day is not available' }, { status: 400 })
  }
  if (data.time === 'afternoon' && isSaturday(data.date)) {
    return NextResponse.json({ error: 'Saturday is mornings only' }, { status: 400 })
  }
  const modelName = data.model ? modelNames.get(data.model) : undefined
  if (data.model && !modelName) {
    return NextResponse.json({ error: 'Unknown model' }, { status: 400 })
  }

  if (!process.env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY not configured')
    return NextResponse.json({ error: 'Email service not configured' }, { status: 503 })
  }
  const resend = new Resend(process.env.RESEND_API_KEY)

  const when = visitWhenLabel(data.date, data.time)
  const timeNote = isSaturday(data.date) ? ' (Saturday, 9am to 1pm)' : ''
  const message = data.message?.trim()

  try {
    const sent = await resend.emails.send({
      from: 'JTH Website <noreply@jthltd.ie>',
      to: [SALES_EMAIL],
      replyTo: data.email,
      subject: `Visit request: ${visitDayLabel(data.date, false)}, ${data.time} – ${data.name}`,
      text: [
        'Someone has asked to visit the workshop. Please call them to confirm.',
        '',
        `When: ${when}${timeNote}`,
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email}`,
        `Would like to see: ${modelName ?? 'Not said'}`,
        message ? `\nMessage:\n${message}` : '',
        '',
        'They have been told you will call to confirm the day and time.',
      ].join('\n'),
    })
    if (sent.error) throw new Error(`Sales email not sent: ${sent.error.message}`)
  } catch (error) {
    console.error('Visit request error:', error)
    return NextResponse.json({ error: 'Failed to send request' }, { status: 500 })
  }

  // The visitor's copy. Sales already has the request, so a failure here is
  // logged and the visitor still sees the thank-you.
  const firstName = data.name.split(/\s+/)[0]
  const copy = await resend.emails
    .send({
      from: 'J Taylor Horseboxes <noreply@jthltd.ie>',
      to: [data.email],
      replyTo: SALES_EMAIL,
      subject: 'Your visit to J Taylor Horseboxes',
      text: [
        `Hello ${firstName},`,
        '',
        `Thank you for asking to visit our workshop. You asked for ${when}.`,
        '',
        `We will call you on ${data.phone} to confirm the day and time.`,
        '',
        `We are at ${WORKSHOP_ADDRESS_LINE}.`,
        `Directions: ${WORKSHOP_DIRECTIONS_URL}`,
        '',
        'If you need to change anything, reply to this email or call 01603 552109.',
        '',
        'J Taylor Horseboxes',
      ].join('\n'),
    })
    .catch((error: unknown) => ({ error }))
  if (copy.error) console.error('Visitor copy not sent:', copy.error)

  return NextResponse.json({ success: true })
}
