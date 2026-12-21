import type { Metadata } from 'next'
import { Clock, MapPin, Navigation, Phone } from 'lucide-react'
import Schema, { generateBreadcrumbSchema } from '@/components/Schema'
import VisitForm, { type VisitModelGroup } from '@/components/visit/VisitForm'
import { loadRange } from '@/lib/range'
import { UK_ORIGIN } from '@/lib/regions'
import { SHARE_IMAGE } from '@/lib/share-image'
import {
  WORKSHOP,
  WORKSHOP_CLOSED_DAY,
  WORKSHOP_DIRECTIONS_URL,
  WORKSHOP_HOURS,
} from '@/lib/workshop'

const URL = `${UK_ORIGIN}/book-a-visit`

export const metadata: Metadata = {
  title: { absolute: 'Book a Visit to Our Norfolk Horsebox Workshop | JTH' },
  description:
    'Pick a day to visit J Taylor Horseboxes in Great Dunham, Norfolk, and see horseboxes being built. We will call you to confirm.',
  alternates: { canonical: URL },
  openGraph: {
    title: 'Book a visit to the JTH workshop',
    description: 'Pick a day to see horseboxes being built in Great Dunham, Norfolk.',
    url: URL,
    siteName: 'J Taylor Horseboxes',
    images: [SHARE_IMAGE],
    locale: 'en_GB',
    type: 'website',
  },
}

/** Every model on sale, by weight, for "Is there a model you would like to see?". */
function modelGroups(): VisitModelGroup[] {
  const pick = (m: { slug: string; name: string }) => ({ slug: m.slug, name: m.name })
  return [
    { label: '3.5 tonne', models: loadRange('35').map(pick) },
    { label: '4.5 tonne', models: loadRange('45').map(pick) },
    { label: '7.2 and 7.5 tonne', models: [...loadRange('72'), ...loadRange('75')].map(pick) },
  ].filter((g) => g.models.length > 0)
}

export default function BookAVisitPage() {
  return (
    <>
      <Schema
        schema={generateBreadcrumbSchema([
          { name: 'Home', url: UK_ORIGIN },
          { name: 'Book a visit', url: URL },
        ])}
      />
      <main className="bg-paper">
        <section className="bg-blue-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <h1 className="font-display text-4xl md:text-6xl text-white leading-[1.05]">
              Book a visit to our workshop
            </h1>
            <p className="mt-5 max-w-2xl text-lg md:text-xl text-blue-100 leading-relaxed">
              Come and see horseboxes being built in Great Dunham, Norfolk. Pick a day, and we will
              call you to confirm.
            </p>
            <div className="mt-8 flex flex-col gap-[4px]" aria-hidden="true">
              <span className="block h-[2px] w-32 bg-brass-light" />
              <span className="block h-px w-20 bg-brass-light/60" />
            </div>
          </div>
        </section>

        <section className="py-10 md:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <VisitForm modelGroups={modelGroups()} />
            </div>

            <aside className="space-y-px self-start border border-line bg-line" aria-label="Workshop details">
              <div className="bg-white p-6">
                <h2 className="flex items-center text-sm font-semibold uppercase tracking-wide text-slate-600">
                  <MapPin className="mr-2 w-4 h-4 text-brass" aria-hidden="true" />
                  Where
                </h2>
                <address className="mt-2 not-italic text-slate-800 leading-relaxed">
                  {WORKSHOP.street}
                  <br />
                  {WORKSHOP.village}, {WORKSHOP.postTown}
                  <br />
                  {WORKSHOP.county} {WORKSHOP.postcode}
                </address>
                <a
                  href={WORKSHOP_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center font-semibold text-blue-700 hover:text-blue-800"
                >
                  Get directions
                  <Navigation className="ml-2 w-4 h-4" aria-hidden="true" />
                </a>
              </div>
              <div className="bg-white p-6">
                <h2 className="flex items-center text-sm font-semibold uppercase tracking-wide text-slate-600">
                  <Clock className="mr-2 w-4 h-4 text-brass" aria-hidden="true" />
                  Open
                </h2>
                <ul className="mt-2 space-y-1 text-slate-800">
                  {WORKSHOP_HOURS.map((h) => (
                    <li key={h.days}>
                      {h.days}, {h.times}
                    </li>
                  ))}
                  <li>{WORKSHOP_CLOSED_DAY}, closed</li>
                </ul>
              </div>
              <div className="bg-white p-6">
                <h2 className="flex items-center text-sm font-semibold uppercase tracking-wide text-slate-600">
                  <Phone className="mr-2 w-4 h-4 text-brass" aria-hidden="true" />
                  Rather call?
                </h2>
                <a href="tel:01603552109" className="mt-2 inline-block text-lg font-semibold text-blue-700 hover:text-blue-800">
                  01603 552109
                </a>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </>
  )
}
