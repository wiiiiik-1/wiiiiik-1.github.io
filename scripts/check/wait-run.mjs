// 等指定 commit 的那次 Actions 运行结束，打印结论与失败步骤
// 用法: node scripts/check/wait-run.mjs <sha 前 7 位>
const repo = 'wiiiiik-1/wiiiiik-1.github.io'
const sha = process.argv[2]
const H = { 'user-agent': 'dsh-check', accept: 'application/vnd.github+json' }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const j = async (u) => {
  const r = await fetch(u, { headers: H, signal: AbortSignal.timeout(25000) })
  if (!r.ok) throw new Error(`${u} -> HTTP ${r.status}`)
  return r.json()
}

let run = null
for (let i = 0; i < 60; i++) {
  const list = await j(`https://api.github.com/repos/${repo}/actions/runs?per_page=5`)
  run = list.workflow_runs.find((r) => r.head_sha.startsWith(sha))
  if (run) {
    process.stdout.write(`\rrun #${run.run_number} ${run.status}   `)
    if (run.status === 'completed') break
  } else {
    process.stdout.write('\r等待运行创建…   ')
  }
  await sleep(6000)
}
console.log(`\n\nrun #${run.run_number}  ${run.status}/${run.conclusion}  ${run.head_sha.slice(0, 7)}`)
const jobs = await j(`https://api.github.com/repos/${repo}/actions/runs/${run.id}/jobs`)
for (const job of jobs.jobs) {
  console.log(`${job.name}: ${job.conclusion}`)
  for (const s of job.steps ?? []) if (s.conclusion !== 'success') console.log(`  ${s.number} ${s.conclusion} ${s.name}`)
}
