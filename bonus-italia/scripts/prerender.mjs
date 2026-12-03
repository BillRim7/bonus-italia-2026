// Dopo `vite build`: genera una pagina HTML statica per ogni categoria
// (URL puliti, title/description propri), più sitemap.xml e robots.txt.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')

// Dominio pubblico del sito: SITE_URL, oppure quello fornito dall'hosting.
function resolveSiteUrl() {
  const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, URL: NETLIFY_URL, CF_PAGES_URL } = process.env
  const raw =
    SITE_URL ||
    (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) ||
    NETLIFY_URL ||
    CF_PAGES_URL
  return raw ? raw.replace(/\/+$/, '') : null
}

const escapeHtml = (value) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Sostituisce un tag del template; fallisce se il template è cambiato e il tag non c'è più.
function replaceOnce(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`prerender: tag non trovato in index.html: ${pattern}`)
  return html.replace(pattern, () => replacement)
}

function setMeta(html, attr, key, content) {
  const pattern = new RegExp(`<meta ${attr}="${key}" content="[^"]*" />`)
  return replaceOnce(html, pattern, `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`)
}

function jsonLd(data) {
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

const siteUrl = resolveSiteUrl()
const vite = await createServer({ root, appType: 'custom', server: { middlewareMode: true } })

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
  const { bonuses } = await vite.ssrLoadModule('/src/data.js')
  const { categoryIds, pageSeo, SITE_NAME } = await vite.ssrLoadModule('/src/seo.js')
  const template = await readFile(path.join(dist, 'index.html'), 'utf8')

  const verification = [
    ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
    ['msvalidate.01', process.env.BING_SITE_VERIFICATION],
  ]
    .filter(([, token]) => token)
    .map(([name, token]) => `<meta name="${name}" content="${escapeHtml(token)}" />`)

  for (const id of categoryIds) {
    const seo = pageSeo(id)
    const url = siteUrl ? siteUrl + seo.path : null
    const items = id === 'all' ? bonuses : bonuses.filter((b) => b.categoria === id)

    const structured = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: seo.title,
        description: seo.description,
        inLanguage: 'it-IT',
        ...(url && { url }),
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: items.length,
          itemListElement: items.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.nome })),
        },
      },
    ]
    if (siteUrl && id === 'all') {
      structured.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: `${siteUrl}/`, inLanguage: 'it-IT' })
    }
    if (siteUrl && id !== 'all') {
      structured.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: seo.h1, item: url },
        ],
      })
    }

    let html = template
    html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(seo.title)}</title>`)
    html = setMeta(html, 'name', 'description', seo.description)
    html = setMeta(html, 'property', 'og:title', seo.title)
    html = setMeta(html, 'property', 'og:description', seo.description)
    html = setMeta(html, 'name', 'twitter:title', seo.title)
    html = setMeta(html, 'name', 'twitter:description', seo.description)
    // canonical e og:url richiedono un URL assoluto: si aggiungono solo se il dominio è noto.
    const absolute = url ? [`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`] : []
    html = replaceOnce(html, /<!--seo-head-->/, [...absolute, ...verification, ...structured.map(jsonLd)].join('\n    '))
    // data-page dice al browser quale categoria è stata prerenderizzata in questo file.
    html = replaceOnce(html, /<div id="root">/, `<div id="root" data-page="${id}">`)
    html = replaceOnce(html, /<!--app-html-->/, renderToString(createElement(App, { initialCategory: id })))

    const file = id === 'all' ? path.join(dist, 'index.html') : path.join(dist, id, 'index.html')
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, html)
  }

  const robots = ['User-agent: *', 'Allow: /']
  if (siteUrl) {
    const lastmod = new Date().toISOString().slice(0, 10)
    const urls = categoryIds
      .map((id) => `  <url>\n    <loc>${siteUrl}${pageSeo(id).path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
      .join('\n')
    await writeFile(
      path.join(dist, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    )
    robots.push('', `Sitemap: ${siteUrl}/sitemap.xml`)
  } else {
    console.warn('prerender: dominio del sito sconosciuto, sitemap.xml e canonical NON generati. Imposta la variabile SITE_URL (es. https://www.miosito.it).')
  }
  await writeFile(path.join(dist, 'robots.txt'), robots.join('\n') + '\n')

  console.log(`prerender: ${categoryIds.length} pagine generate${siteUrl ? ` per ${siteUrl}` : ''}`)
} finally {
  await vite.close()
}
