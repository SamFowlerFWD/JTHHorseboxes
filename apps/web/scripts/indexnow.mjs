// Tells Bing (and the other IndexNow search engines: Yandex, Seznam, Naver,
// Yep) that pages have changed, so they recrawl them within hours instead of
// waiting to come across them. Google does not take part; it reads the
// sitemap.
//
// Run it after a deploy, naming the pages that changed:
//   node scripts/indexnow.mjs https://jthltd.co.uk/horsebox-partitions
// or with --all to send every page in both sitemaps (after a site-wide change):
//   node scripts/indexnow.mjs --all
//
// The key is not a secret: IndexNow checks it by fetching the file of the same
// name from the site (public/<key>.txt), which is how it knows the request
// comes from the site's owner. Both domains serve that file.

const KEY = '61a7ce7fdb89c7ac1da985f19ba6d7a6'
const SITEMAPS = ['https://jthltd.co.uk/sitemap.xml', 'https://jthltd.ie/sitemap.xml']

async function sitemapUrls(sitemap) {
  const res = await fetch(sitemap)
  if (!res.ok) throw new Error(`${sitemap}: ${res.status}`)
  const xml = await res.text()
  return [...xml.matchAll(/<url><loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'))
}

const args = process.argv.slice(2)
const urls = args.includes('--all')
  ? (await Promise.all(SITEMAPS.map(sitemapUrls))).flat()
  : args.filter((a) => a.startsWith('https://'))

if (urls.length === 0) {
  console.error('Name the changed pages (https://...) or pass --all.')
  process.exit(1)
}

// One request per host: IndexNow requires every URL in a request to be on
// the host it names.
const byHost = Map.groupBy(urls, (u) => new URL(u).host)
let failed = false
for (const [host, list] of byHost) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key: KEY, keyLocation: `https://${host}/${KEY}.txt`, urlList: list }),
  })
  // 200 and 202 both mean accepted; 202 means the key is still being checked.
  console.log(`${host}: ${list.length} URLs, ${res.status} ${res.statusText}`)
  if (res.status !== 200 && res.status !== 202) failed = true
}
process.exit(failed ? 1 : 0)
