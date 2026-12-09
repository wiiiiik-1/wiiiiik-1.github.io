// 轮询最近一次 Actions 运行直到结束，打印每步结论；失败则拉注释说明
// 用法: node scripts/check/poll-run.mjs
const repo = 'wiiiiik-1/wiiiiik-1.github.io'
const H = { 'user-agent': 'dsh-migration-check', accept: 'application/vnd.github+json' }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const j = async (u) => {
  const r = await fetch(u, { headers: H, signal: AbortSignal.timeout(25000) })
  if (!r.ok) throw new Error(`${u} -> HTTP ${r.status}`)
  return r.json()
}

let run
for (let i = 0; i < 40; i++) {
  const list = await j(`https://api.github.com/repos/${repo}/actions/runs?per_page=1`)
  run = list.workflow_runs[0]
  if (run) process.stdout.write(`\rrun #${run.run_number} ${run.status}        `)
  if (run?.status === 'completed') break
  await sleep(6000)
}
console.log(`\n\nrun #${run.run_number}  ${run.status}/${run.conclusion}`)
console.log(`commit   ${run.head_sha.slice(0, 7)}  ${run.display_title}`)
console.log(`run url  ${run.html_url}\n`)

const jobs = await j(`https://api.github.com/repos/${repo}/actions/runs/${run.id}/jobs`)
for (const job of jobs.jobs) {
  console.log(`${job.name}: ${job.status}/${job.conclusion}`)
  for (const s of job.steps ?? []) {
    console.log(`  ${String(s.number).padStart(2)} ${(s.conclusion ?? s.status).padEnd(9)} ${s.name}`)
  }
  if (job.conclusion === 'failure') {
    const anns = await j(`https://api.github.com/repos/${repo}/check-runs/${job.id}/annotations`)
    for (const a of anns.filter((x) => x.annotation_level === 'failure')) {
      console.log(`\n  ✗ ${a.message}`)
    }
  }
}

const anns = await j(`https://api.github.com/repos/${repo}/check-runs/${jobs.jobs[0].id}/annotations`)
const warnings = anns.filter((a) => a.annotation_level !== 'failure')
console.log(`\n非失败注释 ${warnings.length} 条:`)
for (const a of warnings) console.log(`  [${a.annotation_level}] ${a.message.slice(0, 160)}`)
