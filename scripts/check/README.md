# 发布与线上校验

三个脚本，只用 Node 内置的 `fetch`，不装依赖。站点域名解析到 TUN 的 198.18.x 假 IP，用 `web_fetch` 取不到，所以一律走这里的 node 脚本。

```bash
node scripts/check/wait-run.mjs <sha 前 7 位>   # 等这个 commit 的 Actions 跑完，只打结论
node scripts/check/poll-run.mjs                 # 等最近一次 Actions，逐步骤打，失败拉注释
node scripts/check/live-post.mjs <slug> [slug]  # 线上文章体检：图片、KaTeX、定界符、收录
```

**优先用 `gh`**（已登录时不受 60 次/小时的匿名限额约束）：

```bash
gh run list --limit 3          # 最近几次运行
gh run watch                   # 跟到结束
```

前两个脚本走的是未认证 REST API，限额用完会直接提示换路；`live-post.mjs` 只访问站点本身，没有限额。

## live-post.mjs 会看什么

- HTTP 状态与页面体积、`<title>`
- 页内每个 `<img src>` 都实际取一遍，按目录分组统计张数与失败数
- KaTeX 渲染数量、`katex-error` 数量
- 残留定界符（`$$`、`\(`、`\[`）——非 0 说明公式没被解析
- `h2` / `h3` 数量
- 首页 `/` 与 `/archive/` 是否收录了这一篇

## 注意

- GitHub API 未认证时限速 60 次/小时，403 时等一会儿再跑。
- 这些脚本只读线上，不改仓库；仓库内的锚点/图片一致性检查用 `node scripts/check-anchors.mjs`。
