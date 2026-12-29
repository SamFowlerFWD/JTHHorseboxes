'use client'

import { useState, useEffect } from 'react'
import Hero from '@/components/Hero'
import Link from 'next/link'
import { getRegionFromCookie } from '@/lib/configurator/region'
import { journeyForLead, trackEvent } from '@/lib/analytics'
import { WORKSHOP, WORKSHOP_CLOSED_DAY, WORKSHOP_DIRECTIONS_URL, WORKSHOP_HOURS } from '@/lib/workshop'

const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/JTaylorHorseboxesLtd/',
  instagram: 'https://www.instagram.com/jth_horseboxes/',
}
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  Calendar,
  Navigation,
  CheckCircle,
  Facebook,
  Instagram,
  Users
} from 'lucide-react'

const models = [
  { value: '', label: 'Select a model (optional)' },
  // JTH Range - 3.5 Tonne
  { value: 'principle-35', label: 'Principle 35 (3.5T)' },
  { value: 'professional-35', label: 'Professional 35 (3.5T)' },
  { value: 'progeny-35', label: 'Progeny 35 (3.5T)' },
  // JTH Range - 4.5 Tonne
  { value: 'jth-principle-45', label: 'Principle 45 (4.5T)' },
  { value: 'jth-professional-45', label: 'Professional 45 (4.5T)' },
  { value: 'jth-progeny-45', label: 'Progeny 45 (4.5T)' },
  // Aeos Pre-Built Range - 4.5 Tonne
  { value: 'aeos-edge-45', label: 'Aeos Edge 45 (4.5T)' },
  { value: 'aeos-freedom-45', label: 'Aeos Freedom 45 (4.5T)' },
  { value: 'aeos-discovery-45', label: 'Aeos Discovery 45 (4.5T)' },
  { value: 'aeos-edge-st-45', label: 'Aeos Edge ST 45 (4.5T)' },
  // Premium Range - 7.2T & 7.5T
  { value: 'aeos-discovery-72', label: 'Aeos Discovery 72 (7.2T)' },
  { value: 'helios-75', label: 'Helios 75 (7.5T)' },
]

const reasonsGB = [
  {
    icon: Phone,
    title: 'Call Us Direct',
    description: 'Speak to our expert team for immediate assistance',
    action: '01603 552109',
    link: 'tel:01603552109'
  },
  {
    icon: Calendar,
    title: 'Book a Viewing',
    description: 'Schedule a visit to our Norfolk workshop',
    action: 'Book Now',
    link: '#contact-form'
  },
  {
    icon: Instagram,
    title: 'Connect on Socials',
    description: 'Follow our latest builds on Instagram and Facebook',
    action: 'Follow Us',
    link: '#socials'
  },
  {
    icon: MessageSquare,
    title: 'Get a Quote',
    description: 'Receive a personalised quotation',
    action: 'Request Quote',
    link: '#contact-form'
  }
]

const reasonsIE = [
  {
    icon: Phone,
    title: 'Call Us',
    description: 'Speak to our Ireland representative directly',
    action: '+353 87 255 7015',
    link: 'tel:+353872557015'
  },
  {
    icon: Mail,
    title: 'Email Us',
    description: 'Get in touch about your requirements',
    action: 'Send Email',
    link: '#contact-form'
  },
  {
    icon: MessageSquare,
    title: 'Get a Quote',
    description: 'Receive a personalised quotation in EUR',
    action: 'Request Quote',
    link: '#contact-form'
  }
]

export default function ContactPageClient() {
  const [isIreland, setIsIreland] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    model: '',
    message: '',
    marketingConsent: false,
    // Hidden trap field (lib/spam-guard.ts): people never see it
    website: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  useEffect(() => {
    // Detect Ireland from hostname (.ie domain) since /contact is shared
    const onIrishDomain = window.location.hostname.endsWith('.ie')
    if (onIrishDomain) {
      setIsIreland(true)
    } else {
      const cookieRegion = getRegionFromCookie()
      setIsIreland(cookieRegion === 'IE')
    }
  }, [])
  const reasons = isIreland ? reasonsIE : reasonsGB

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      // In production, this would send to your API
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, region: isIreland ? 'IE' : 'GB' })
      })

      if (response.ok) {
        setSubmitStatus('success')
        // Counted in Google Analytics only if the visitor accepted cookies.
        // The model picked is the only detail from the form that is sent; never
        // the name, contact details or message.
        trackEvent('generate_lead', {
          form: 'contact',
          region: isIreland ? 'IE' : 'GB',
          horsebox_model: formData.model || 'not given',
          ...journeyForLead(),
        })
        setFormData({
          name: '',
          email: '',
          phone: '',
          model: '',
          message: '',
          marketingConsent: false,
          website: ''
        })
      } else {
        setSubmitStatus('error')
      }
    } catch (error) {
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  return (
    <main className="bg-white">
      {/* Hero Section */}
      <Hero 
        primarySrc="/models/professional-35/04.webp"
        fallbackSrc="/hero.webp"
        height="md"
        overlay="gradient"
      >
        <div className="w-full self-end pb-14 md:pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h1 className="font-display text-5xl md:text-7xl text-white leading-[1.04] animate-slideUp">
                Get in Touch
              </h1>
              <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed animate-slideUp animation-delay-200">
                {isIreland
                  ? 'Contact our team about horsebox deliveries to Ireland.'
                  : 'Visit our Norfolk workshop or contact our team.'}
              </p>
              <div className="mt-10 flex flex-col gap-[4px] animate-slideUp animation-delay-200">
                <span className="block h-[2px] w-32 bg-brass-light" />
                <span className="block h-px w-20 bg-brass-light/60" />
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-4 animate-slideUp animation-delay-400">
                <a href={isIreland ? 'tel:+353872557015' : 'tel:01603552109'} className="btn-on-dark">
                  <Phone className="mr-2 w-5 h-5" strokeWidth={1.5} />
                  {isIreland ? 'Call +353 87 255 7015' : 'Call 01603 552109'}
                </a>
                <a href="#contact-form" className="btn-on-dark-outline">
                  Send Message
                </a>
              </div>
            </div>
          </div>
        </div>
      </Hero>

      {/* Quick Contact Options */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`grid gap-6 ${isIreland ? 'md:grid-cols-3' : 'md:grid-cols-4'}`}>
            {reasons.map((reason, index) => (
              <a
                key={index}
                href={reason.link}
                className="bg-white p-6 border border-line hover:border-ink/30 transition-colors group"
              >
                <div className="flex mb-5">
                  <reason.icon className="w-7 h-7 text-brass" strokeWidth={1.25} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{reason.title}</h3>
                <p className="text-sm text-slate-600 mb-4">{reason.description}</p>
                <span className="text-blue-700 font-semibold flex items-center">
                  {reason.action}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Main Contact Section */}
      <section className="py-20 md:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16">
            {/* Contact Information */}
            <div>
              <h2 className="font-display text-4xl md:text-5xl text-ink leading-[1.1] mb-8">
                {isIreland ? (
                  <>Contact Our<span className="block mt-2">Ireland Team</span></>
                ) : (
                  <>Visit Our<span className="block mt-2">Norfolk Workshop</span></>
                )}
              </h2>
              <div className="w-28 h-[2px] bg-brass mb-8"></div>

              <div className="space-y-6 mb-8">
                {isIreland ? (
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 text-brass mt-1 mr-4 flex-shrink-0" strokeWidth={1.5} />
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">Ireland Representative</h3>
                      <p className="text-slate-600">
                        Paul Morton<br />
                        Taylors Lane<br />
                        Ballyboden, Rathfarnham<br />
                        Dublin, D16 CV91
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 text-brass mt-1 mr-4 flex-shrink-0" strokeWidth={1.5} />
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">Workshop Address</h3>
                      <p className="text-slate-600">
                        {WORKSHOP.name}<br />
                        {WORKSHOP.street}<br />
                        {WORKSHOP.village}<br />
                        {WORKSHOP.postTown}, {WORKSHOP.county}<br />
                        {WORKSHOP.postcode}
                      </p>
                      <a
                        href={WORKSHOP_DIRECTIONS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 hover:text-blue-800 font-semibold mt-2 inline-flex items-center"
                      >
                        Get Directions
                        <Navigation className="ml-2 w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start">
                  <Phone className="w-5 h-5 text-brass mt-1 mr-4 flex-shrink-0" strokeWidth={1.5} />
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Phone</h3>
                    <a href={isIreland ? 'tel:+353872557015' : 'tel:01603552109'} className="text-slate-600 hover:text-blue-700">
                      {isIreland ? '+353 87 255 7015' : '01603 552109'}
                    </a>
                    {isIreland && (
                      <p className="text-sm text-slate-500 mt-1">Ireland representative - Paul Morton</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start">
                  <Mail className="w-5 h-5 text-brass mt-1 mr-4 flex-shrink-0" strokeWidth={1.5} />
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Email</h3>
                    <a href={isIreland ? 'mailto:Paul@JTHltd.ie' : 'mailto:sales@jthltd.co.uk'} className="text-slate-600 hover:text-blue-700">
                      {isIreland ? 'Paul@JTHltd.ie' : 'sales@jthltd.co.uk'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start">
                  <Clock className="w-5 h-5 text-brass mt-1 mr-4 flex-shrink-0" strokeWidth={1.5} />
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      {isIreland ? 'Contact Hours' : 'Opening Hours'}
                    </h3>
                    {isIreland ? (
                      // Paul Morton's contact hours in Ireland, not the
                      // Norfolk workshop's opening hours.
                      <div className="text-slate-600 space-y-1">
                        <p><span className="font-semibold">Monday - Friday:</span> 9:00 AM - 5:00 PM</p>
                        <p><span className="font-semibold">Saturday & Sunday:</span> By appointment only</p>
                      </div>
                    ) : (
                      <div className="text-slate-600 space-y-1">
                        {WORKSHOP_HOURS.map((h) => (
                          <p key={h.days}><span className="font-semibold">{h.days}:</span> {h.times}</p>
                        ))}
                        <p><span className="font-semibold">{WORKSHOP_CLOSED_DAY}:</span> Closed</p>
                      </div>
                    )}
                  </div>
                </div>

                {isIreland && (
                  <div className="flex items-start">
                    <Navigation className="w-5 h-5 text-brass mt-1 mr-4 flex-shrink-0" strokeWidth={1.5} />
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">Delivery to Ireland</h3>
                      <p className="text-slate-600">
                        We deliver direct to Ireland with full handover training included.
                        Collection from our Norfolk workshop is also available.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Media */}
              <div id="socials" className="border-t border-slate-200 pt-8 scroll-mt-32">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Connect on Socials</h3>
                <p className="text-sm text-slate-600 mb-4">See our latest builds and news.</p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={SOCIAL_LINKS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-blue-700 hover:text-white text-slate-700 transition-colors"
                  >
                    <Facebook className="w-5 h-5" aria-hidden="true" />
                    Facebook
                  </a>
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-pink-600 hover:text-white text-slate-700 transition-colors"
                  >
                    <Instagram className="w-5 h-5" aria-hidden="true" />
                    Instagram
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div id="contact-form" className="bg-slate-50 p-8 md:p-10">
              <h3 className="text-2xl font-semibold text-slate-900 mb-6">Send Us a Message</h3>
              
              {submitStatus === 'success' ? (
                <div className="bg-blue-50 border border-blue-200 p-6 text-center">
                  <CheckCircle className="w-10 h-10 text-brass mx-auto mb-4" strokeWidth={1.25} />
                  <h4 className="text-lg font-semibold text-blue-950 mb-2">Thank You!</h4>
                  <p className="text-blue-800">
                    We've received your message and will get back to you as soon as we can.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Spam trap: hidden from people and screen readers, filled in by bots */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label htmlFor="website">Leave this empty</label>
                    <input
                      type="text"
                      id="website"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition-colors"
                      placeholder="John Smith"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition-colors"
                        placeholder="john@example.com"
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition-colors"
                        placeholder="07123 456789"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="model" className="block text-sm font-semibold text-slate-700 mb-2">
                      Model of Interest
                    </label>
                    <select
                      id="model"
                      name="model"
                      value={formData.model}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition-colors"
                    >
                      {models.map(model => (
                        <option key={model.value} value={model.value}>
                          {model.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-semibold text-slate-700 mb-2">
                      Your Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-green-200 transition-colors resize-none"
                      placeholder="Tell us about your requirements or ask any questions..."
                    />
                  </div>

                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="marketingConsent"
                      name="marketingConsent"
                      checked={formData.marketingConsent}
                      onChange={handleChange}
                      className="mt-1 mr-3 w-4 h-4 text-blue-700 border-slate-300 focus:ring-blue-600"
                    />
                    <label htmlFor="marketingConsent" className="text-sm text-slate-600">
                      I would like to receive news and offers from JTH. You can unsubscribe at any time.
                    </label>
                  </div>

                  {submitStatus === 'error' && (
                    <div className="bg-red-50 border border-red-200 p-4 text-red-700">
                      <p className="text-sm">
                        There was an error sending your message. Please try again or call us directly on {isIreland ? '+353 87 255 7015' : '01603 552109'}.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full btn-premium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      'Sending...'
                    ) : (
                      <>
                        Send Message
                        <Send className="ml-2 w-5 h-5" />
                      </>
                    )}
                  </button>

                  <p className="text-xs text-slate-500 text-center">
                    By submitting this form, you agree to our privacy policy. 
                    We don&apos;t sell your details or share them for anyone else&apos;s marketing.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Additional Information */}
      <section className="py-20 md:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {!isIreland && (
              <div className="text-center">
                <div className="flex justify-center mb-5">
                  <Users className="w-7 h-7 text-brass" strokeWidth={1.25} />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-4">Workshop Visits</h3>
                <p className="text-slate-600">
                  Come and see our horseboxes being built in our Norfolk workshop. We can&apos;t guarantee a
                  particular model will be in, but there are always boxes to view, so please call ahead.
                </p>
              </div>
            )}

            <div className="text-center">
              <div className="flex justify-center mb-5">
                <MessageSquare className="w-7 h-7 text-brass" strokeWidth={1.25} />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-4">Expert Advice</h3>
              <p className="text-slate-600">
                Our knowledgeable team is here to help you choose the perfect horsebox.
                We&apos;ll discuss your requirements and guide you through all available options.
              </p>
            </div>

            {isIreland && (
              <div className="text-center">
                <div className="flex justify-center mb-5">
                  <Navigation className="w-7 h-7 text-brass" strokeWidth={1.25} />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-4">Direct Delivery</h3>
                <p className="text-slate-600">
                  We deliver directly to Ireland with full handover training included.
                  All pricing available in EUR. No hidden costs or surprises.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-blue-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-4xl md:text-5xl text-white leading-[1.1] mb-8">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto">
            Whether you're ready to order or just exploring options, we're here to help
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href={isIreland ? '/ireland' : '/models'} className="btn-on-dark">
              Browse Our Models
            </Link>
            <a href={isIreland ? 'tel:+353872557015' : 'tel:01603552109'} className="btn-on-dark-outline">
              <Phone className="mr-2 w-5 h-5" />
              {isIreland ? 'Call +353 87 255 7015' : 'Call 01603 552109'}
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}