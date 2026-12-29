import type { Metadata } from 'next'
import Link from 'next/link'
import VisitCountSwitch from '@/components/VisitCountSwitch'
import AnalyticsChoice from '@/components/AnalyticsChoice'
import { COMPANY, PRIVACY_LAST_UPDATED } from '@/lib/legal'

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description:
    'The cookies J Taylor Horseboxes uses: one to remember your region, and Google Analytics on jthltd.co.uk only if you accept them. No advertising cookies.',
  alternates: { canonical: 'https://jthltd.co.uk/cookie-policy' },
}

export default function CookiePolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 md:py-20">
      <h1 className="font-display text-3xl md:text-4xl text-ink mb-3 leading-[1.1]">Cookie Policy</h1>
      <p className="text-sm text-slate-500 mb-10">Last updated: {PRIVACY_LAST_UPDATED}</p>

      <div className="space-y-8 text-slate-700 leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-slate-900 [&_h2]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_a]:text-blue-600 [&_a]:underline">
        <section>
          <p className="text-lg">
            We set one cookie to remember whether you are browsing our UK or Irish site. On
            jthltd.co.uk we also ask whether we may use Google Analytics cookies, and set them only
            if you accept. We do not use advertising or social media cookies, and we do not track you
            across other websites. We also count visits to jthltd.co.uk without cookies; the sections
            below say how, and how to switch each off.
          </p>
        </section>

        <section>
          <h2>The cookies we set</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-300 text-left">
                  <th className="py-2 pr-4 font-semibold text-slate-900">Name</th>
                  <th className="py-2 pr-4 font-semibold text-slate-900">Purpose</th>
                  <th className="py-2 pr-4 font-semibold text-slate-900">Expires</th>
                  <th className="py-2 font-semibold text-slate-900">Type</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-3 pr-4 font-mono text-xs">region</td>
                  <td className="py-3 pr-4">
                    Remembers whether you are viewing the United Kingdom or Ireland version of the
                    site, so that pricing, contact details and available models are shown correctly.
                  </td>
                  <td className="py-3 pr-4">1 year</td>
                  <td className="py-3">Functional</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-3 pr-4 font-mono text-xs">_ga</td>
                  <td className="py-3 pr-4">
                    Google Analytics. Tells one visitor from another, so that we can count visitors
                    and see how the site is used. Set on jthltd.co.uk only, and only if you accept.
                  </td>
                  <td className="py-3 pr-4">2 years</td>
                  <td className="py-3">Analytics</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-3 pr-4 font-mono text-xs">_ga_7L864NRWNY</td>
                  <td className="py-3 pr-4">
                    Google Analytics. Keeps track of your current visit. Set on jthltd.co.uk only, and
                    only if you accept.
                  </td>
                  <td className="py-3 pr-4">2 years</td>
                  <td className="py-3">Analytics</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4">
            The <span className="font-mono text-sm">region</span> cookie is strictly necessary to
            deliver the site you asked for, so we do not ask for consent to set it. It holds only a
            two-letter region code. It contains no name, no identifier and nothing that could be used
            to recognise you elsewhere.
          </p>
        </section>

        <section>
          <h2>Google Analytics</h2>
          <p>
            On jthltd.co.uk we ask, the first time you visit, whether we may use Google Analytics.
            Nothing from Google loads until you accept. If you do, it records the pages you view, the
            website that sent you, your approximate location, your type of browser and device, and
            actions such as sending an enquiry, tapping a phone number or using one of our
            calculators. With an enquiry it records the model you picked, if any, the page you came
            from and which calculators or For Sale pages you used; never your name, contact details
            or message. To do that, a short note of your visit is kept in your browser&rsquo;s
            session storage, and deleted when you close the tab. We use this to see which pages
            help people and to improve the site. Google&rsquo;s advertising features are switched
            off, and the data is not used to show you adverts.
          </p>
          <p className="mt-3">
            We do not use Google Analytics on jthltd.co.uk if your browser sends a Global Privacy
            Control or Do Not Track signal, unless you accept here. We do not use it on jthltd.ie.
            Your choice is kept in your browser&rsquo;s storage, not in a cookie. You can change it
            at any time here, or with the Cookie settings link at the foot of every page:
          </p>
          <AnalyticsChoice />
        </section>

        <section>
          <h2>What we do not use</h2>
          <ul>
            <li>No advertising, retargeting or conversion-tracking pixels.</li>
            <li>No social media tracking cookies.</li>
            <li>No cross-site tracking of any kind.</li>
          </ul>
        </section>

        <section>
          <h2>Counting visits</h2>
          <p>
            On jthltd.co.uk we count visits with Cloudflare Web Analytics, so that we can see which
            pages are read and improve the site. It sets no cookies and stores nothing on your
            device. It records the page viewed, the website that linked to it, the country, the
            type of browser and device, and how quickly the page loaded. It does not record your
            name, it is not used to identify you, and it does not follow you to other websites.
          </p>
          <p className="mt-3">
            We do not count visits on jthltd.ie, or visits from browsers that send a Global Privacy
            Control or Do Not Track signal. You can also switch counting off for this browser:
          </p>
          <VisitCountSwitch />
        </section>

        <section>
          <h2>Managing cookies</h2>
          <p>
            You can delete or block cookies through your browser settings. Blocking the Google
            Analytics cookies has no effect on how the site works. If you block the{' '}
            <span className="font-mono text-sm">region</span> cookie, the site will still work, but
            it may show you the wrong region&rsquo;s contact details and you may need to reselect
            your region on each visit.
          </p>
        </section>

        <section>
          <h2>More information</h2>
          <p>
            Our <Link href="/privacy-policy">Privacy Policy</Link> explains how we handle personal
            data more generally. If you have a question about cookies, email{' '}
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
          </p>
        </section>
      </div>
    </main>
  )
}
