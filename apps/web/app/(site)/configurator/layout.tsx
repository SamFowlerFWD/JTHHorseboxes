import type { Metadata } from 'next'

// The configurator page is a client component, so its title and description
// live here. Before it went in the menu (29 Dec 2026) it had none of its own
// and showed the homepage's.
export const metadata: Metadata = {
  title: { absolute: 'Build and Price Your Horsebox | JTH Configurator' },
  description:
    'Choose your JTH horsebox, chassis and extras and see a guide price, ex VAT, with a payment plan. We email you a copy, and our sales team will go through it with you.',
  openGraph: {
    title: 'Build and Price Your Horsebox | JTH Horseboxes',
    description:
      'Choose your horsebox, chassis and extras and see a guide price with a payment plan.',
  },
}

export default function ConfiguratorLayout({ children }: { children: React.ReactNode }) {
  return children
}
