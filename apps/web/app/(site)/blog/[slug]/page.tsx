import { Metadata } from 'next'
import { getBlogPost, getBlogPosts, type SanityBlogPost } from '@/lib/sanity/client'
import { notFound } from 'next/navigation'

export const runtime = 'edge'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, User, Tag, ArrowLeft, ArrowRight } from 'lucide-react'
import Schema, { generateBreadcrumbSchema, generateArticleSchema } from '@/components/Schema'
import { authorOf } from '@/lib/blog/authors'
import { articleSeo, categoryAnchor } from '@/lib/blog/article-seo'
import { prepareArticleHtml, excerptRepeatsOpening } from '@/lib/blog/article-html'

const SITE = 'https://jthltd.co.uk'

interface BlogPostPageProps {
  params: {
    slug: string
  }
}

const absolute = (src: string | undefined) => (src ? (src.startsWith('/') ? `${SITE}${src}` : src) : undefined)

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/**
 * Three more articles to read. This used to be "the three newest in the
 * category", which sent every article to the same three and left the rest
 * with no links in. The articles are now taken as one ring, category by
 * category, and each shows the three after it: every article is linked
 * from three others, including the one that has a category to itself.
 */
function relatedTo(all: SanityBlogPost[], post: SanityBlogPost): SanityBlogPost[] {
  const ring = [...all].sort((a, b) => (a.category ?? '').localeCompare(b.category ?? ''))
  const at = ring.findIndex((p) => p._id === post._id)
  if (at < 0) return ring.slice(0, 3)
  return [1, 2, 3]
    .map((step) => ring[(at + step) % ring.length])
    .filter((p, i, list) => p._id !== post._id && list.indexOf(p) === i)
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const post = await getBlogPost(params.slug)

  // An article that does not exist is a 404; see app/not-found.tsx.
  if (!post) notFound()

  const seo = articleSeo[params.slug]
  const author = authorOf(post.content)
  const title = seo?.metaTitle ?? post.metaTitle ?? post.title
  const description = seo?.metaDescription ?? post.metaDescription ?? post.excerpt

  return {
    // The titles in lib/blog/article-seo.ts are whole titles, brand included.
    title: seo ? { absolute: seo.metaTitle } : title,
    description,
    authors: author ? [{ name: author.name, url: author.url }] : undefined,
    openGraph: {
      title,
      description,
      type: 'article',
      url: `${SITE}/blog/${params.slug}`,
      images: post.featuredImage?.asset?.url ? [{ url: post.featuredImage.asset.url }] : [],
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: author ? [author.url] : undefined,
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = await getBlogPost(params.slug)

  if (!post) {
    notFound()
  }

  const slug = post.slug.current
  const url = `${SITE}/blog/${slug}`
  const seo = articleSeo[slug]
  const author = authorOf(post.content)
  const relatedPosts = relatedTo(await getBlogPosts(), post)

  // The description written for the article doubles as its standfirst. The
  // imported excerpt is shown only where it adds something: on 15 of the 19
  // it was the article's own first sentences, printed a second time.
  const standfirst =
    seo?.metaDescription ?? (excerptRepeatsOpening(post.excerpt, post.content) ? null : post.excerpt)

  const html = post.content
    ? prepareArticleHtml(post.content, { title: post.title, inline: seo?.inline, repoint: seo?.repoint })
    : null

  const breadcrumbs = [
    { name: 'Home', url: SITE },
    { name: 'Blog', url: `${SITE}/blog` },
    { name: post.title, url },
  ]

  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbs)
  const articleSchema = generateArticleSchema({
    headline: post.title,
    description: seo?.metaDescription ?? post.excerpt ?? '',
    url,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    image: absolute(post.featuredImage?.asset?.url),
    section: post.category,
    author,
  })

  const anchor = categoryAnchor(post.category)

  return (
    <>
      <Schema schema={[breadcrumbSchema, articleSchema]} />

      <article className="min-h-screen bg-slate-50">
        {/* Header with Featured Image */}
        <div className="relative">
          {post.featuredImage?.asset?.url ? (
            <div className="relative h-96 md:h-[500px] w-full">
              <Image
                src={post.featuredImage.asset.url}
                alt={post.featuredImage.alt || post.title}
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-transparent" />
            </div>
          ) : (
            <div className="h-64 md:h-80 bg-blue-800" />
          )}

          {/* Title Overlay */}
          <div className="absolute inset-x-0 bottom-0">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
              {post.category && (
                <Link
                  href={anchor ? `/blog#${anchor}` : '/blog'}
                  className="inline-flex items-center bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors mb-4"
                >
                  {post.category}
                </Link>
              )}
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white mb-4 leading-tight">
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-white/90">
                <div className="flex items-center">
                  <User className="w-5 h-5 mr-2" aria-hidden="true" />
                  {author ? (
                    <span>
                      By{' '}
                      <Link href={author.path} rel="author" className="font-medium underline underline-offset-4 hover:text-white">
                        {author.name}
                      </Link>
                    </span>
                  ) : (
                    <span>J Taylor Horseboxes</span>
                  )}
                </div>
                {post.publishedAt && (
                  <div className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2" aria-hidden="true" />
                    <time dateTime={post.publishedAt}>{longDate(post.publishedAt)}</time>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link
            href="/blog"
            className="inline-flex items-center text-blue-700 hover:text-blue-800 font-medium mb-8 group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
            All articles
          </Link>

          {standfirst && (
            <div className="bg-blue-50 border-l-4 border-blue-600 p-6 mb-12">
              <p className="text-xl text-slate-700 leading-relaxed">{standfirst}</p>
            </div>
          )}

          {/* Main Content */}
          {html ? (
            <div
              className="font-display prose prose-lg prose-slate max-w-none prose-headings:text-ink prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6 prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-h4:text-xl prose-p:text-slate-700 prose-p:leading-relaxed prose-p:mb-6 prose-a:text-blue-700 prose-a:underline prose-a:underline-offset-4 hover:prose-a:text-blue-800 prose-strong:text-ink prose-ul:my-6 prose-ul:list-disc prose-ul:pl-6 prose-ol:my-6 prose-ol:list-decimal prose-ol:pl-6 prose-li:text-slate-700 prose-li:my-2 prose-img:rounded-lg prose-img:shadow-lg prose-blockquote:border-l-4 prose-blockquote:border-blue-600 prose-blockquote:bg-blue-50 prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:rounded-r-lg prose-blockquote:not-italic prose-code:bg-slate-100 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:text-slate-800"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <div className="text-center py-12 text-slate-500">
              <p>Content is being prepared. Check back soon.</p>
            </div>
          )}

          {/* Where this article leads: the pages it is the evidence for. */}
          {seo && seo.next.length > 0 && (
            <aside className="mt-14 border-t border-slate-200 pt-10" aria-labelledby="next-heading">
              <h2 id="next-heading" className="font-display text-2xl text-ink leading-[1.1]">Where to go next</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-3">
                {seo.next.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex h-full flex-col border border-line bg-white p-5 transition-colors hover:border-ink"
                    >
                      <span className="font-semibold text-ink group-hover:text-blue-800">{link.label}</span>
                      <span className="mt-2 text-sm leading-relaxed text-slate-600">{link.line}</span>
                      <ArrowRight className="mt-4 h-4 w-4 text-brass" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {author && (
            <aside className="mt-10 border border-line bg-white p-6" aria-labelledby="author-heading">
              <p className="text-sm text-slate-600">Written by</p>
              <h2 id="author-heading" className="mt-1 font-display text-2xl text-ink leading-[1.1]">{author.name}</h2>
              <p className="mt-3 text-slate-700 leading-relaxed">{author.summary}</p>
              <Link
                href={author.path}
                className="mt-4 inline-flex items-center font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800"
              >
                All articles by {author.name}
              </Link>
            </aside>
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-12 pt-8 border-t border-slate-200">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center border border-line px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    <Tag className="w-3 h-3 mr-2" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Share Section */}
          <div className="mt-12 pt-8 border-t border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Share this article</h2>
            <div className="flex gap-3">
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium text-sm"
              >
                Twitter
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium text-sm"
              >
                Facebook
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium text-sm"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="bg-white py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="font-display text-3xl text-ink mb-8 leading-[1.1]">Related Articles</h2>
              <div className="grid md:grid-cols-3 gap-8">
                {relatedPosts.map((relatedPost) => (
                  <Link
                    key={relatedPost._id}
                    href={`/blog/${relatedPost.slug.current}`}
                    className="group bg-slate-50 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  >
                    {relatedPost.featuredImage?.asset?.url && (
                      <div className="relative h-48 overflow-hidden">
                        <Image
                          src={relatedPost.featuredImage.asset.url}
                          alt=""
                          fill
                          className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      {relatedPost.category && (
                        <span className="inline-flex items-center border border-line bg-paper px-2.5 py-1 text-xs text-slate-600 mb-3">
                          {relatedPost.category}
                        </span>
                      )}
                      <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-700 transition-colors line-clamp-2">
                        {relatedPost.title}
                      </h3>
                      <p className="text-slate-600 line-clamp-3 text-sm">
                        {articleSeo[relatedPost.slug.current]?.metaDescription ?? relatedPost.excerpt}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CTA Section */}
        <div className="bg-slate-50 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-blue-900 p-12 text-center text-white">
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
        </div>
      </article>
    </>
  )
}
