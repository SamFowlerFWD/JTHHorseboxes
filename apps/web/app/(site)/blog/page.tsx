import { Metadata } from 'next'
import { getBlogPosts, type SanityBlogPost } from '@/lib/sanity/client'
import Link from 'next/link'
import Image from 'next/image'
import Hero from '@/components/Hero'
import Schema, { generateBreadcrumbSchema } from '@/components/Schema'
import { KEVIN_PARKER, authorOf } from '@/lib/blog/authors'
import { articleSeo, articleCategories } from '@/lib/blog/article-seo'
import { ARTICLES_SHARE_IMAGE } from '@/lib/share-image'

const SITE = 'https://jthltd.co.uk'

/** The article shown first: the longest, and the one buyers most need. */
const FEATURED_SLUG = 'before-you-buy-a-horsebox'

export const metadata: Metadata = {
  // Was "Horsebox Advice & Tips | J Taylor Horseboxes Blog", which the site
  // template then suffixed with the brand a second time.
  title: { absolute: 'Horsebox Advice: Payload, Safety & Buying Guides | JTH' },
  description:
    'Articles by Kevin Parker on horsebox payload, strength, ventilation, safety checks and what to ask a builder before you buy.',
  openGraph: {
    title: 'Horsebox Advice: Payload, Safety & Buying Guides',
    description: 'Articles by Kevin Parker on horsebox payload, strength, ventilation and what to ask before you buy.',
    type: 'website',
    url: `${SITE}/blog`,
    images: [ARTICLES_SHARE_IMAGE],
  },
}

const describe = (post: SanityBlogPost) => articleSeo[post.slug.current]?.metaDescription ?? post.excerpt

function ArticleCard({ post }: { post: SanityBlogPost }) {
  const author = authorOf(post.content)
  return (
    <Link
      href={`/blog/${post.slug.current}`}
      className="group flex h-full flex-col bg-white border border-line shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300"
    >
      {post.featuredImage?.asset?.url && (
        <div className="relative h-48 overflow-hidden">
          <Image
            src={post.featuredImage.asset.url}
            alt=""
            fill
            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-700 transition-colors">
          {post.title}
        </h3>
        <p className="text-slate-600 text-sm leading-relaxed">{describe(post)}</p>
        {author && <p className="mt-auto pt-4 text-xs text-slate-500">By {author.name}</p>}
      </div>
    </Link>
  )
}

export default async function BlogPage() {
  const posts = await getBlogPosts()

  const featuredPost = posts.find((p) => p.slug.current === FEATURED_SLUG) || posts.find((p) => p.featured) || posts[0]
  const rest = posts.filter((p) => p._id !== featuredPost?._id)

  // Articles grouped under their category, each with an anchor. The category
  // buttons used to link to /blog?category=..., which this page never read:
  // every button reloaded the same list under a second address.
  const sections = articleCategories
    .map((category) => ({ ...category, posts: rest.filter((p) => p.category === category.name) }))
    .filter((section) => section.posts.length > 0)
  const uncategorised = rest.filter((p) => !articleCategories.some((c) => c.name === p.category))
  if (uncategorised.length > 0) sections.push({ name: 'More articles', anchor: 'more', line: '', posts: uncategorised })

  const breadcrumbs = [
    { name: 'Home', url: SITE },
    { name: 'Blog', url: `${SITE}/blog` },
  ]

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Horsebox advice from J Taylor Horseboxes',
    url: `${SITE}/blog`,
    inLanguage: 'en-GB',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: posts.length,
      itemListElement: posts.map((post, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: post.title,
        url: `${SITE}/blog/${post.slug.current}`,
      })),
    },
  }

  return (
    <>
      <Schema schema={[generateBreadcrumbSchema(breadcrumbs), collectionSchema]} />

      {/* Hero Section */}
      <Hero
        primarySrc="/images/blog/kph-helios-75-horsebox-2023-full-ramp.webp"
        alt="A KPH horsebox parked beside a field with its side ramp down and the horse area open"
        height="md"
        overlay="gradient"
      >
        <div className="w-full self-end pb-14 md:pb-20">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl md:text-6xl text-white leading-[1.06]">
              Horsebox Advice &amp; Tips
            </h1>
            <p className="mt-6 text-lg md:text-xl text-white/90 leading-relaxed">
              Articles by{' '}
              <Link href={KEVIN_PARKER.path} className="underline underline-offset-4 hover:text-white">
                Kevin Parker
              </Link>{' '}
              on payload, safety and how horses travel. Read them before you talk to any builder, us included.
            </p>
            <div className="mt-10 flex flex-col gap-[4px]">
              <span className="block h-[2px] w-32 bg-brass-light" />
              <span className="block h-px w-20 bg-brass-light/60" />
            </div>
          </div>
        </div>
      </Hero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* No posts state */}
        {posts.length === 0 && (
          <div className="text-center py-16">
            <h2 className="font-display text-2xl text-ink mb-4">Content Coming Soon</h2>
            <p className="text-lg text-slate-600 mb-2">
              We&apos;re preparing horsebox advice for you.
            </p>
            <p className="text-slate-500">
              Check back soon, or <Link href="/contact" className="text-blue-700 hover:text-blue-800 underline">contact us</Link> for immediate help.
            </p>
          </div>
        )}

        {/* Featured Post */}
        {featuredPost && (
          <div className="mb-16">
            <h2 className="font-display text-2xl text-ink mb-6">Start here</h2>
            <Link
              href={`/blog/${featuredPost.slug.current}`}
              className="group block bg-white border border-line shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300"
            >
              <div className="md:flex">
                {featuredPost.featuredImage?.asset?.url && (
                  <div className="md:w-1/2 relative h-64 md:h-auto">
                    <Image
                      src={featuredPost.featuredImage.asset.url}
                      alt=""
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className={`${featuredPost.featuredImage?.asset?.url ? 'md:w-1/2' : 'w-full'} p-8`}>
                  {featuredPost.category && (
                    <span className="inline-flex items-center border border-line bg-paper px-2.5 py-1 text-sm text-slate-600 mb-4">
                      {featuredPost.category}
                    </span>
                  )}
                  <h3 className="font-display text-3xl text-ink mb-4 group-hover:text-blue-700 transition-colors leading-[1.1]">
                    {featuredPost.title}
                  </h3>
                  <p className="text-lg text-slate-600 mb-6">{describe(featuredPost)}</p>
                  {authorOf(featuredPost.content) && (
                    <p className="text-sm text-slate-500">By {authorOf(featuredPost.content)?.name}</p>
                  )}
                  <div className="mt-6 flex items-center text-blue-700 font-medium group-hover:text-blue-800">
                    Read the article
                  </div>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Jump to a category */}
        {sections.length > 1 && (
          <nav aria-label="Article categories" className="mb-12">
            <ul className="flex flex-wrap gap-3">
              {sections.map((section) => (
                <li key={section.anchor}>
                  <a
                    href={`#${section.anchor}`}
                    className="inline-block border border-line px-4 py-2 font-medium text-slate-700 transition-colors hover:border-ink/30 hover:text-ink"
                  >
                    {section.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {sections.map((section) => (
          <section key={section.anchor} id={section.anchor} className="mb-16 scroll-mt-28" aria-labelledby={`${section.anchor}-heading`}>
            <h2 id={`${section.anchor}-heading`} className="font-display text-3xl text-ink leading-[1.1]">{section.name}</h2>
            {section.line && <p className="mt-3 text-lg text-slate-600">{section.line}</p>}
            <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {section.posts.map((post) => (
                <ArticleCard key={post._id} post={post} />
              ))}
            </div>
          </section>
        ))}

        {/* CTA Section */}
        <div className="mt-20 bg-blue-900 p-12 text-center text-white">
          <h2 className="font-display text-3xl mb-4 leading-[1.1]">Talk to the people who build them</h2>
          <p className="text-xl mb-8 text-blue-100">
            Tell us what you carry and we&apos;ll tell you which horsebox will do it.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="btn-on-dark"
            >
              Get a Quote
            </Link>
            <Link
              href="/models"
              className="btn-on-dark-outline"
            >
              See our horseboxes
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
