import type { Metadata } from 'next'
import Link from 'next/link'
import Hero from '@/components/Hero'
import Schema, { generateBreadcrumbSchema, generateProfilePageSchema } from '@/components/Schema'
import { getLocalBlogPosts } from '@/lib/blog/posts'
import { KEVIN_PARKER, authorOf } from '@/lib/blog/authors'
import { articleSeo, articleCategories } from '@/lib/blog/article-seo'
import { ARTICLES_SHARE_IMAGE } from '@/lib/share-image'

/**
 * Kevin Parker's author page.
 *
 * Every article on the site is his, and each now links here from its
 * byline and its structured data. The page exists so that "who is giving
 * this advice?" has an answer a reader, and a search engine, can open.
 *
 * It says what Sam has confirmed about him (he owned KPH before James
 * Taylor took it over and renamed it JTH), what the site already says, and
 * his own words from the articles. See lib/blog/authors.ts before adding
 * more.
 */

const author = KEVIN_PARKER

export const metadata: Metadata = {
  title: { absolute: 'Kevin Parker of KPH: Horsebox Builder and Author | JTH' },
  description:
    'Kevin Parker owned KPH, the horsebox builder that became J Taylor Horseboxes. Read his articles on payload, strength, ventilation and how horses travel.',
  openGraph: {
    title: 'Kevin Parker of KPH: Horsebox Builder and Author',
    description: 'His articles on horsebox payload, strength, ventilation and how horses travel.',
    type: 'profile',
    url: author.url,
    images: [ARTICLES_SHARE_IMAGE],
  },
}

export default function KevinParkerPage() {
  // Articles are credited by their own first line, so this list cannot
  // claim one he did not sign.
  const articles = getLocalBlogPosts().filter((post) => authorOf(post.content)?.slug === author.slug)

  const sections = articleCategories
    .map((category) => ({
      ...category,
      posts: articles.filter((post) => post.category === category.name),
    }))
    .filter((section) => section.posts.length > 0)
  const uncategorised = articles.filter((post) => !articleCategories.some((c) => c.name === post.category))

  const breadcrumbs = [
    { name: 'Home', url: 'https://jthltd.co.uk' },
    { name: 'Blog', url: 'https://jthltd.co.uk/blog' },
    { name: author.name, url: author.url },
  ]

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), generateProfilePageSchema(author)]} />
      <main>
        <Hero
          primarySrc="/images/blog/kph-helios-75-horsebox-2023-full-ramp.webp"
          alt="A KPH horsebox parked beside a field with its side ramp down and the horse area open"
          height="md"
          overlay="gradient"
        >
          <div className="w-full self-end pb-14 md:pb-20">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75">
                <Link href="/" className="hover:text-white">Home</Link>
                <span className="mx-2" aria-hidden="true">/</span>
                <Link href="/blog" className="hover:text-white">Articles</Link>
                <span className="mx-2" aria-hidden="true">/</span>
                <span aria-current="page">{author.name}</span>
              </nav>
              <h1 className="font-display text-4xl md:text-6xl text-white leading-[1.06]">
                <span className="block text-base md:text-lg tracking-wide text-brass-light">Author</span>
                {author.name}
              </h1>
              <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed">
                Kevin owned KPH, the business that became J Taylor Horseboxes. Every article on this site is his.
              </p>
              <div className="mt-10 flex flex-col gap-[4px]">
                <span className="block h-[2px] w-32 bg-brass-light" />
                <span className="block h-px w-20 bg-brass-light/60" />
              </div>
            </div>
          </div>
        </Hero>

        <section className="bg-white py-16 md:py-24" aria-labelledby="about-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
              <div>
                <h2 id="about-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
                  Who is writing
                </h2>
                <p className="mt-6 text-lg text-slate-700 leading-relaxed">
                  Kevin Parker owned Kevin Parker Horseboxes (KPH), and the Aeos and Helios ranges are his designs.
                  In 2025 James Taylor took the business over and renamed it J Taylor Horseboxes (JTH). We build
                  those designs in Norfolk today.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  The articles here are his. They cover a payload you can prove on a weighbridge, a horse area strong
                  enough for a bad day, and air, grip and quiet designed around how a horse experiences a journey. On
                  payload he writes that he has &ldquo;been pushing the importance of horsebox payloads for over 20
                  years&rdquo;.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  He is plain about where the rules run out. On strength he notes that legislation on horsebox safety
                  is lacking, and describes turning to the Vehicle Builders and Repairers Association (VBRA) for
                  guidance on testing.
                </p>
                <p className="mt-5 text-lg text-slate-700 leading-relaxed">
                  Read them before you talk to any builder, us included.
                </p>
              </div>

              <dl className="self-start border border-line bg-paper">
                <div className="border-b border-line p-6">
                  <dt className="text-sm text-slate-600">Articles on this site</dt>
                  <dd className="mt-1 font-display text-3xl text-ink tabular-nums">{articles.length}</dd>
                </div>
                <div className="border-b border-line p-6">
                  <dt className="text-sm text-slate-600">His designs in our range</dt>
                  <dd className="mt-1 text-ink">
                    <Link href="/4-5-tonne-horseboxes" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">
                      Aeos, at 4.5 tonnes
                    </Link>
                    ,{' '}
                    <Link href="/models/aeos-discovery-72" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">
                      Aeos Discovery 72
                    </Link>{' '}
                    and{' '}
                    <Link href="/models/helios-75" className="text-blue-700 underline underline-offset-4 hover:text-blue-800">
                      Helios 75
                    </Link>
                  </dd>
                </div>
                <div className="p-6">
                  <dt className="text-sm text-slate-600">Elsewhere</dt>
                  <dd className="mt-1">
                    <a
                      href={author.sameAs[0]}
                      target="_blank"
                      rel="noopener noreferrer me"
                      className="text-blue-700 underline underline-offset-4 hover:text-blue-800"
                    >
                      Kevin Parker Horseboxes on YouTube
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="bg-paper py-16 md:py-24" aria-labelledby="articles-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="articles-heading" className="font-display text-3xl md:text-4xl text-ink leading-[1.1]">
              Articles by {author.name}
            </h2>

            {[...sections, ...(uncategorised.length > 0 ? [{ name: 'More', anchor: 'more', line: '', posts: uncategorised }] : [])].map((section) => (
              <div key={section.anchor} className="mt-12">
                <h3 className="font-display text-2xl text-ink leading-[1.1]">{section.name}</h3>
                {section.line && <p className="mt-2 text-slate-600">{section.line}</p>}
                <ul className="mt-6 grid gap-4 md:grid-cols-2">
                  {section.posts.map((post) => (
                    <li key={post._id}>
                      <Link
                        href={`/blog/${post.slug.current}`}
                        className="group flex h-full flex-col border border-line bg-white p-6 transition-colors hover:border-ink"
                      >
                        <span className="text-lg font-semibold text-ink group-hover:text-blue-800">{post.title}</span>
                        <span className="mt-2 text-sm leading-relaxed text-slate-600">
                          {articleSeo[post.slug.current]?.metaDescription ?? post.excerpt}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-blue-900 py-16 md:py-24 text-white">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-3xl md:text-4xl leading-[1.1]">The horseboxes we build</h2>
            <p className="mt-6 text-lg text-blue-100 leading-relaxed">
              Payload and safety equipment are published for every model.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/4-5-tonne-horseboxes" className="btn-on-dark">4.5 tonne horseboxes</Link>
              <Link href="/3-5-tonne-horseboxes" className="btn-on-dark-outline">3.5 tonne horseboxes</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
