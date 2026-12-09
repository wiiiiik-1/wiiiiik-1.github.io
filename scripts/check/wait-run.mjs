// 等指定 commit 的那次 Actions 运行结束，打印结论与失败步骤
// 用法: node scripts/check/wait-run.mjs <sha 前 7 位>
//
// 用的是未认证的 GitHub REST API（60 次/小时）。限额用完会直接提示改用 gh。
// 更省事的路子：gh run list --limit 3 / gh run watch
const repo = 'wiiiiik-1/wiiiiik-1.github.io'
const sha = process.argv[2]
if (!sha) {
  console.error('用法: node scripts/check/wait-run.mjs <sha 前 7 位>')
  process.exit(1)
}

const H = { 'user-agent': 'dsh-check', accept: 'application/vnd.github+json' }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const j = async (u) => {
  const r = await fetch(u, { headers: H, signal: AbortSignal.timeout(25000) })
  if (r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0') {
    throw new Error('GitHub API 限额用完（未认证 60 次/小时）。改用 `gh run list --limit 3` 或 `gh run watch`，或等一小时。')
  }
  if (!r.ok) throw new Error(`${u} -> HTTP ${r.status}`)
  return r.json()
}

async function main() {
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
  if (!run) throw new Error(`没找到 ${sha} 对应的运行（可能还没推上去）`)
  console.log(`\n\nrun #${run.run_number}  ${run.status}/${run.conclusion}  ${run.head_sha.slice(0, 7)}`)
  const jobs = await j(`https://api.github.com/repos/${repo}/actions/runs/${run.id}/jobs`)
  for (const job of jobs.jobs) {
    console.log(`${job.name}: ${job.conclusion}`)
    for (const s of job.steps ?? []) {
      if (s.conclusion !== 'success') console.log(`  ${s.number} ${s.conclusion} ${s.name}`)
    }
  }
  if (run.conclusion !== 'success') process.exitCode = 1
}

await main().catch((e) => {
  console.error(`\n${e.message}`)
  process.exit(1)
})
