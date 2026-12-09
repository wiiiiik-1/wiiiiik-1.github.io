// 校验已上线的文章：页面状态、每张图都能取到、公式渲染成 KaTeX、没有残留定界符、首页/归档收录
// 用法: node scripts/check/live-post.mjs <slug> [slug ...]
const base = 'https://wiiiiik-1.github.io'
const slugs = process.argv.slice(2)
if (!slugs.length) {
  console.error('用法: node scripts/check/live-post.mjs <slug> [slug ...]')
  process.exit(1)
}

const get = (u) => fetch(u, { signal: AbortSignal.timeout(30000) })
const text = async (u) => (await get(u)).text()
const count = (html, re) => (html.match(re) ?? []).length

const home = await text(base + '/')
const archive = await text(base + '/archive/')

for (const slug of slugs) {
  console.log(`\n=== ${slug}`)
  const r = await get(`${base}/posts/${slug}/`)
  const html = await r.text()
  console.log(`status ${r.status}   ${(html.length / 1024).toFixed(0)} KB`)
  const title = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '').trim()
  console.log(`title  ${title}`)

  const imgs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1])
  const groups = {}
  let bad = 0
  for (const s of imgs) {
    const key = s.replace(/\/[^/]+$/, '') || '/'
    groups[key] = (groups[key] ?? 0) + 1
    const ir = await get(new URL(s, base).href)
    if (ir.status !== 200) {
      bad++
      console.log(`  ✗ ${ir.status} ${s}`)
    }
  }
  const dirs = Object.entries(groups)
    .map(([k, n]) => `${k.split('/').slice(-1)[0]}=${n}`)
    .join('  ')
  console.log(`图   ${imgs.length} 张，失败 ${bad}   ${dirs}`)

  const katex = count(html, /class="katex"/g)
  const display = count(html, /katex-display/g)
  console.log(`KaTeX ${katex} 处（块级 ${display}），katex-error ${count(html, /katex-error/g)}`)
  console.log(`残留定界符  $$ ${count(html, /\$\$/g)}   \\( ${count(html, /\\\(/g)}   \\[ ${count(html, /\\\[/g)}`)
  console.log(`h2 ${count(html, /<h2[ >]/g)}   h3 ${count(html, /<h3[ >]/g)}`)
  console.log(`收录  首页 ${home.includes(`/posts/${slug}/`)}   归档 ${archive.includes(`/posts/${slug}/`)}`)
}
