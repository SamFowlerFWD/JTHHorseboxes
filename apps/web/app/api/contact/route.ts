import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { z } from 'zod'
import {
  priceSubmittedQuote,
  salesQuoteEmail,
  customerQuoteEmail,
  type PricedQuote,
} from '@/lib/configurator/quote-email'
import { isTrapFilled, visitorIp, allowSubmission, allowCustomerCopy } from '@/lib/spam-guard'

export const runtime = 'edge'

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone is required').max(30),
  model: z.string().optional(),
  message: z.string().min(1, 'Message is required').max(5000),
  marketingConsent: z.boolean().optional(),
  region: z.enum(['GB', 'IE']).optional(),
  // Configurator submission fields
  source: z.string().optional(),
  configuration: z.any().optional(),
  // Other builds the customer saved to compare (customer feedback passed on
  // by Sam, 30 Dec 2026). Up to three, sent with the one on screen.
  otherBuilds: z.array(z.any()).max(3).optional(),
  // No longer used: the sales agent choice was removed (Sam, 29 Dec 2026).
  // Kept so a page loaded before then can still send its quote.
  agentName: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // A bot filled in the hidden field: answer as if sent, send nothing
    if (isTrapFilled(body)) {
      return NextResponse.json({ success: true })
    }

    const data = contactSchema.parse(body)

    if (!(await allowSubmission(visitorIp(request.headers)))) {
      return NextResponse.json(
        { error: 'Too many messages. Please call us instead.' },
        { status: 429 }
      )
    }

    const resend = new Resend(process.env.RESEND_API_KEY)

    if (!process.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not configured')
      return NextResponse.json(
        { error: 'Email service not configured' },
        { status: 503 }
      )
    }

    const isConfiguratorSubmission = data.source === 'configurator' && data.configuration
    // Repriced from the price list; null if the model is not one we offer
    const quote = isConfiguratorSubmission ? priceSubmittedQuote(data.configuration) : null
    // The build on screen first, then any saved to compare with it
    const quotes = quote
      ? [quote, ...(data.otherBuilds ?? []).map(b => priceSubmittedQuote(b)).filter((q): q is PricedQuote => q !== null)]
      : []

    // Build email body. A configurator submission that cannot be repriced
    // still reaches sales, with the raw details, so nothing is lost.
    const configDetails = isConfiguratorSubmission && !quote
      ? `\n\n--- CONFIGURATOR DETAILS ---\n${JSON.stringify(data.configuration, null, 2)}`
      : ''

    const modelLine = data.model ? `Model of Interest: ${data.model}\n` : ''

    // Who gets the enquiry. Irish enquiries go to Paul and to sales
    // (Sam, 29 Dec 2026); the reply-to for an Irish customer is Paul.
    const isIreland = data.region === 'IE'
    const ADMIN_EMAIL = isIreland ? 'paul@jthltd.ie' : 'sales@jthltd.co.uk'
    const recipients: string[] = isIreland
      ? ['paul@jthltd.ie', 'sales@jthltd.co.uk']
      : ['sales@jthltd.co.uk']


    // Counted before the sales email, so that email can say whether the
    // customer got their copy
    const sendCopy = quote ? await allowCustomerCopy(data.email) : false

    const salesEmail: { subject: string; text: string; html?: string } = quote
      ? salesQuoteEmail(
          quotes,
          {
            name: data.name,
            email: data.email,
            phone: data.phone,
          },
          sendCopy
        )
      : {
          subject: isConfiguratorSubmission
            ? `New Configurator Submission from ${data.name}`
            : `New Enquiry from ${data.name}`,
          text: [
            `New ${isConfiguratorSubmission ? 'configurator submission' : 'website enquiry'}`,
            '',
            `Name: ${data.name}`,
            `Email: ${data.email}`,
            `Phone: ${data.phone}`,
            modelLine,
            `Message: ${data.message}`,
            '',
            `Marketing Consent: ${data.marketingConsent ? 'Yes' : 'No'}`,
            configDetails,
          ].join('\n'),
        }

    // Send notification to the JTH sales team. Resend reports a
    // refused send as { error } rather than throwing.
    const sent = await resend.emails.send({
      // From sales@, not noreply@: Resend advises against no-reply senders,
      // and a reply then reaches someone (Sam, 29 Dec 2026)
      from: 'JTH Website <sales@jthltd.co.uk>',
      to: recipients,
      replyTo: data.email,
      subject: salesEmail.subject,
      text: salesEmail.text,
      ...(salesEmail.html ? { html: salesEmail.html } : {}),
    })
    if (sent.error) throw new Error(`Sales email not sent: ${sent.error.message}`)

    // The customer's copy. Sales already has the submission, so a failure
    // here is logged and the customer still sees the thank-you page.
    if (quote && sendCopy) {
      const copy = customerQuoteEmail(quotes, data.name)
      const customerSent = await resend.emails.send({
        from: 'J Taylor Horseboxes <sales@jthltd.co.uk>',
        to: [data.email],
        replyTo: ADMIN_EMAIL,
        subject: copy.subject,
        text: copy.text,
        html: copy.html,
      })
      if (customerSent.error) {
        console.error('Customer quote email not sent:', customerSent.error)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      )
    }

    console.error('Contact form error:', error)
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    )
  }
}
