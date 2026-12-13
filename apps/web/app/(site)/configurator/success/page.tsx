'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CheckCircle, Download, Mail, Phone } from 'lucide-react'
import Link from 'next/link'

function SuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [leadId, setLeadId] = useState<string | null>(null)

  useEffect(() => {
    const id = searchParams.get('id')
    if (id) {
      setLeadId(id)
    } else {
      // Redirect to configurator if no ID
      router.push('/configurator')
    }
  }, [searchParams, router])

  return (
    <main className="min-h-screen bg-paper">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Success Icon */}
        <div className="flex justify-center mb-8">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-16 h-16 text-blue-700" />
          </div>
        </div>

        {/* Success Message */}
        <div className="text-center mb-12">
          <h1 className="font-display text-3xl text-ink mb-4 leading-[1.1]">
            Thank you, we have your quote
          </h1>
          <p className="text-lg text-slate-600">
            We have emailed you a copy of what you chose. Our sales team will be in touch to go through it with you.
          </p>
        </div>

        {/* What Happens Next */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 mb-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">What happens next</h2>
          
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-700 font-semibold">1</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">A copy by email</h3>
                <p className="text-slate-600">
                  The email lists your horsebox, your extras and the prices. The figures are a guide, not a formal quote. If it hasn't arrived, check your junk folder.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-700 font-semibold">2</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">A call from our sales team</h3>
                <p className="text-slate-600">
                  They will go through your choices with you, answer your questions and prepare your formal quote.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-700 font-semibold">3</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Securing your build slot</h3>
                <p className="text-slate-600">
                  When you are ready to go ahead, your deposit secures your place in the build schedule.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-blue-50 rounded-xl p-6 mb-8">
          <h3 className="font-semibold text-slate-900 mb-4">Questions in the meantime?</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <a
              href="tel:+441603552109"
              className="flex items-center gap-3 text-blue-700 hover:text-blue-800 transition-colors"
            >
              <Phone className="w-5 h-5" />
              <span>Call: 01603 552109</span>
            </a>
            <a
              href="mailto:sales@jthltd.co.uk"
              className="flex items-center gap-3 text-blue-700 hover:text-blue-800 transition-colors"
            >
              <Mail className="w-5 h-5" />
              <span>Email: sales@jthltd.co.uk</span>
            </a>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/configurator"
            className="px-6 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors text-center"
          >
            Create Another Configuration
          </Link>
          <Link
            href="/models"
            className="px-6 py-3 bg-blue-700 text-white rounded-lg font-medium hover:bg-blue-800 transition-colors text-center flex items-center justify-center gap-2"
          >
            Browse Our Models
          </Link>
        </div>
      </div>
    </main>
  )
}

export default function ConfiguratorSuccessPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-paper flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-700 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </main>
    }>
      <SuccessContent />
    </Suspense>
  )
}