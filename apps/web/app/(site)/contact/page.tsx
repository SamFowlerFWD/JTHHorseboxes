import ContactPageClient from './ContactPageClient'
import Schema, { localBusinessSchema, generateBreadcrumbSchema } from '@/components/Schema'
import type { Metadata } from 'next'
import { SHARE_IMAGE } from '@/lib/share-image'

export const metadata: Metadata = {
  // A whole title: the site template added the brand a second time.
  title: { absolute: 'Contact J Taylor Horseboxes | Visit Our Norfolk Workshop' },
  description: 'Contact J Taylor Horseboxes: visit our Norfolk workshop, call 01603 552109 or email sales@jthltd.co.uk. Open Monday to Friday, weekends by appointment.',
  openGraph: {
    title: 'Contact J Taylor Horseboxes',
    description: 'Get in touch with JTH. Visit our workshop, arrange a viewing, or discuss your requirements with our team.',
    // Was /contact/showroom.jpg, which never existed.
    images: [SHARE_IMAGE],
  },
  alternates: {
    canonical: 'https://jthltd.co.uk/contact',
  },
}

const breadcrumbs = [
  { name: 'Home', url: 'https://jthltd.co.uk' },
  { name: 'Contact', url: 'https://jthltd.co.uk/contact' }
]

export default function ContactPage() {
  return (
    <>
      <Schema schema={[localBusinessSchema, generateBreadcrumbSchema(breadcrumbs)]} />
      <ContactPageClient />
    </>
  )
}