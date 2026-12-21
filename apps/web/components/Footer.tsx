'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { CookieSettingsButton } from '@/components/CookieBanner'
import { usePathname } from 'next/navigation'
import { getRegionFromCookie } from '@/lib/configurator/region'
import { Facebook, Instagram, Youtube, MapPin, Phone, Mail, ChevronRight } from 'lucide-react'

export default function Footer() {
  const pathname = usePathname()
  const [cookieRegion, setCookieRegion] = useState<string | null>(null)

  // The cookie is only readable in the browser, so it is read after mount.
  useEffect(() => {
    setCookieRegion(getRegionFromCookie())
  }, [pathname])

  // The path decides first, and it is known on the server. Region used to be
  // worked out entirely in an effect, so the HTML of every Irish page was
  // sent with the UK footer: links to models not sold in Ireland, the UK
  // phone number and the UK logo, corrected only once JavaScript ran. A
  // crawler reading the HTML saw the UK one. The cookie is the fallback for
  // pages both sites share, such as /contact.
  const isIreland = pathname.startsWith('/ireland') || cookieRegion === 'IE'

  return (
    <footer className="bg-slate-900 text-white">
      {/* Newsletter Section */}
      <div className="bg-blue-600">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold text-white mb-1">Stay Updated</h3>
              <p className="text-blue-100">Get the latest news and exclusive offers</p>
            </div>
            <form className="flex gap-2 w-full md:w-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="px-4 py-2 bg-white text-slate-900 placeholder-slate-500 flex-1 md:w-64"
              />
              <button
                type="submit"
                className="px-6 py-2 bg-slate-900 text-white font-medium hover:bg-slate-800 transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-6">
              <Image
                src={isIreland ? '/logo-ireland.jpg' : '/logo.webp'}
                alt="J Taylor Horseboxes"
                width={180}
                height={50}
                className="h-12 w-auto"
                unoptimized
              />
            </Link>
            <p className="text-slate-400 mb-6 leading-relaxed">
              {isIreland
                ? 'Premium British horseboxes delivered direct to Ireland. Handcrafted in Norfolk, incorporating the legacy of KPH.'
                : 'Premium British horseboxes for discerning owners. Incorporating the legacy of KPH, built for the future with innovation and materials technology.'}
            </p>
            <div className="flex items-center gap-4">
              <a href="https://www.facebook.com/JTaylorHorseboxesLtd/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-slate-800 hover:bg-blue-600 transition-colors flex items-center justify-center">
                <Facebook className="w-5 h-5" />
                <span className="sr-only">Facebook</span>
              </a>
              <a href="https://www.instagram.com/jth_horseboxes/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-slate-800 hover:bg-blue-600 transition-colors flex items-center justify-center">
                <Instagram className="w-5 h-5" />
                <span className="sr-only">Instagram</span>
              </a>
              <a href="#" className="w-10 h-10 bg-slate-800 hover:bg-blue-600 transition-colors flex items-center justify-center">
                <Youtube className="w-5 h-5" />
                <span className="sr-only">YouTube</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-6">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link href={isIreland ? '/ireland' : '/models'} className="text-slate-400 hover:text-blue-400 transition-colors">
                  {isIreland ? 'Ireland Models' : 'All Models'}
                </Link>
              </li>
              {!isIreland && (
                <>
                  <li>
                    <Link href="/3-5-tonne-horseboxes" className="text-slate-400 hover:text-blue-400 transition-colors">
                      3.5 Tonne Horseboxes
                    </Link>
                  </li>
                  <li>
                    <Link href="/4-5-tonne-horseboxes" className="text-slate-400 hover:text-blue-400 transition-colors">
                      4.5 Tonne Horseboxes
                    </Link>
                  </li>
                  <li>
                    <Link href="/7-5-tonne-horseboxes" className="text-slate-400 hover:text-blue-400 transition-colors">
                      7.2 &amp; 7.5 Tonne Horseboxes
                    </Link>
                  </li>
                  <li>
                    <Link href="/horsebox-payload-calculator" className="text-slate-400 hover:text-blue-400 transition-colors">
                      Payload Calculator
                    </Link>
                  </li>
                  <li>
                    <Link href="/how-much-does-a-horse-weigh" className="text-slate-400 hover:text-blue-400 transition-colors">
                      Horse Weight Calculator
                    </Link>
                  </li>
                  <li>
                    <Link href="/how-much-does-a-horsebox-weigh" className="text-slate-400 hover:text-blue-400 transition-colors">
                      Horsebox Weight Guide
                    </Link>
                  </li>
                  <li>
                    <Link href="/c1-licence" className="text-slate-400 hover:text-blue-400 transition-colors">
                      C1 Licence Guide
                    </Link>
                  </li>
                  <li>
                    <Link href="/horsebox-insurance" className="text-slate-400 hover:text-blue-400 transition-colors">
                      Horsebox Insurance Guide
                    </Link>
                  </li>
                  <li>
                    <Link href="/horseboxes-for-sale" className="text-slate-400 hover:text-blue-400 transition-colors">
                      Horseboxes For Sale
                    </Link>
                  </li>
                  <li>
                    <Link href="/horsebox-repairs" className="text-slate-400 hover:text-blue-400 transition-colors">
                      Horsebox Repairs
                    </Link>
                  </li>
                  <li>
                    <Link href="/horsebox-partitions" className="text-slate-400 hover:text-blue-400 transition-colors">
                      Horsebox Partitions
                    </Link>
                  </li>
                  <li>
                    {/* JTH's own hire business, coming soon (17 Dec 2026). Runs on Horsebox Hire Software. */}
                    <a href="https://jthhorseboxhire.horseboxhiresoftware.co.uk" className="text-slate-400 hover:text-blue-400 transition-colors">
                      Horsebox Hire
                    </a>
                  </li>
                </>
              )}
              {isIreland && (
                <li>
                  <Link href="/ireland/in-stock" className="text-slate-400 hover:text-blue-400 transition-colors">
                    In Stock
                  </Link>
                </li>
              )}
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-blue-400 transition-colors">
                  Get a Quote
                </Link>
              </li>
              {!isIreland && (
                <li>
                  <Link href="/book-a-visit" className="text-slate-400 hover:text-blue-400 transition-colors">
                    Book a Visit
                  </Link>
                </li>
              )}
              <li>
                <Link href="/about" className="text-slate-400 hover:text-blue-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-blue-400 transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Model Ranges */}
          <div>
            <h3 className="font-semibold text-white mb-6">
              {isIreland ? 'Available Models' : 'Model Ranges'}
            </h3>
            <ul className="space-y-4">
              <li>
                <div className="text-blue-300 font-medium mb-2">Customisable Range</div>
                <ul className="ml-3 space-y-2">
                  <li>
                    <Link href={isIreland ? '/ireland/models/professional-35' : '/models/professional-35'} className="text-slate-400 hover:text-blue-400 transition-colors">
                      Professional 35
                    </Link>
                  </li>
                  <li>
                    <Link href={isIreland ? '/ireland/models/principle-35' : '/models/principle-35'} className="text-slate-400 hover:text-blue-400 transition-colors">
                      Principle 35
                    </Link>
                  </li>
                </ul>
              </li>
              {!isIreland && (
                <>
                  <li>
                    <div className="text-blue-300 font-medium mb-2">AEOS Range</div>
                    <ul className="ml-3 space-y-2">
                      <li>
                        <Link href="/models/aeos-edge-45" className="text-slate-400 hover:text-blue-400 transition-colors">
                          Edge 45
                        </Link>
                      </li>
                      <li>
                        <Link href="/models/aeos-discovery-45" className="text-slate-400 hover:text-blue-400 transition-colors">
                          Discovery 45
                        </Link>
                      </li>
                      <li>
                        <Link href="/models/aeos-discovery-72" className="text-slate-400 hover:text-blue-400 transition-colors">
                          Aeos Discovery 72
                        </Link>
                      </li>
                    </ul>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-white mb-6">Get in Touch</h3>
            <ul className="space-y-4">
              <li>
                <a href={isIreland ? 'tel:+353872557015' : 'tel:+441603552109'} className="text-slate-400 hover:text-blue-400 transition-colors flex items-start gap-3">
                  <Phone className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-white">Call Us</div>
                    <div>{isIreland ? '+353 87 255 7015' : '+44 1603 552109'}</div>
                  </div>
                </a>
              </li>
              <li>
                <a href={isIreland ? 'mailto:Paul@JTHltd.ie' : 'mailto:sales@jthltd.co.uk'} className="text-slate-400 hover:text-blue-400 transition-colors flex items-start gap-3">
                  <Mail className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-white">Email</div>
                    <div>{isIreland ? 'Paul@JTHltd.ie' : 'sales@jthltd.co.uk'}</div>
                  </div>
                </a>
              </li>
              <li>
                <div className="flex items-start gap-3 text-slate-400">
                  <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-white">
                      {isIreland ? 'Ireland Representative' : 'Location'}
                    </div>
                    {isIreland ? (
                      <>
                        <div>Paul Morton</div>
                        <div>Ballyboden, Rathfarnham</div>
                        <div>Dublin, D16 CV91</div>
                      </>
                    ) : (
                      <div>Norfolk, England</div>
                    )}
                  </div>
                </div>
              </li>
            </ul>

            <Link
              href="/contact"
              className="inline-flex items-center mt-6 px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
            >
              Get Quote
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6 text-sm text-slate-400">
              <p>&copy; {new Date().getFullYear()} J Taylor Horseboxes Ltd. All rights reserved.</p>
              {/* blue-300: the brand's blue-400 is 4.1:1 on slate-900, under the 4.5 needed. */}
              <span className="text-blue-300 font-medium">Made in Great Britain</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
              <Link href="/privacy-policy" className="text-slate-400 hover:text-blue-400 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms-conditions" className="text-slate-400 hover:text-blue-400 transition-colors">
                Terms & Conditions
              </Link>
              <Link href="/cookie-policy" className="text-slate-400 hover:text-blue-400 transition-colors">
                Cookie Policy
              </Link>
              <CookieSettingsButton className="text-slate-400 hover:text-blue-400 transition-colors" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}