# 博客内容地图（给后续会话）

> **用途**：让新的会话不必先读完 9 篇、约 17 万字符，就能知道这里**有什么、怎么写的、还能补什么**。
> **最后更新**：2026-12-20（新增独立篇「机器学习与网络安全」，Lecture 10a，16 张幻灯片；并核实 Lecture 10 与 Lecture 9 第 12–17 页是同一套手写稿、只是分页不同，未另起一篇）
> **状态**：本地 = 远端 = 已部署，CI 全绿。

---

## 0. 一句话现状

一个 Ink & Paper 风格的数学笔记站。主体是**一个六篇的系列**（假设检验 → 多臂老虎机 → ETC/UCB → Thompson Sampling → 强化学习/MDP → Bellman/Q-learning）+ 一篇导论，前面再补**三篇前置章节**（数学工具箱 → 概率论基础 → 数理统计基础），外加一个把十篇拆成 60 个知识点、101 条依赖边的**知识拓扑页 `/map/`**；2026-12 起还多出两篇**同属这个课外线的独立笔记**：`queueing-intro`（Lecture 8，排队论）与 `task-assignment-and-scheduling`（Lecture 9，任务分配与调度），它们既不属于这个系列，也不进拓扑图。示意图由脚本生成、可复现；每篇末尾附手写讲义原页扫描。

---

## 1. 站点与仓库

| 项 | 值 |
|---|---|
| 线上地址 | <https://wiiiiik-1.github.io/> |
| 仓库 | `wiiiiik-1/wiiiiik-1.github.io`，分支 `main` |
| 技术栈 | Astro 5.18.2 + Markdown + `remark-math` / `rehype-katex`（构建时渲染公式）；依赖用 lockfile 锁定，CI 跑 `npm ci` |
| 部署 | push 到 `main` → `.github/workflows/deploy.yml` → GitHub Pages，约 2 分钟 |
| 本地命令 | `npm install` / `npm run dev` / `npm run build` / `npm run new -- "标题" slug "标签"` |
| 页面 | `/` 首页、`/posts/`、`/posts/<slug>/`、`/map/`（知识拓扑）、`/tags/`、`/archive/`、`/about/`、`/rss.xml` |

内容集合的 schema 在 `src/content.config.ts`：`title, description, date, updated?, tags[], draft, featured, pdf?, lang`。

**目录约定**（2026-12-09 整理后；根目录只留入口文件与下面这些）

| 路径 | 放什么 | 入库 |
|---|---|---|
| `src/` `public/` `docs/` `scripts/` | 站点源码、图片、文档、可复现脚本 | ✅ |
| `.figs/` | `make-figures.py --out .figs` 出的图解草稿，核对后再复制进 `public/images/` | 忽略 |
| `.tmp/` | 缓存与临时产物：`lectures/lec*`（讲义提文本与页图）、`piptmp/`、`archify-out/`、`mig-digest/`。2026-12-09 清掉 npm/pip/node 缓存与 MinGit（省 361 MB），2026-12-20 清掉 `pylibs/`（49.8 MB，系统 Python 已有 matplotlib）与根目录 `.pnpm-store/`（182.5 MB） | 忽略 |
| `_uploads/` | 用户提供的原始材料（旧稿、讲义、截图），索引见 `_uploads/README.md` | 忽略 |
| `dsh-migrate/` | DSH 从虚拟机搬到宿主机的迁移工具，初始提交就带进来了，与博客源码无关但有意保留 | ✅ |
| `refs/` | 本地参考书（DeGroot 概率统计 911 页、Silberschatz 数据库） | 忽略 |
| `_agent/` | 代理脚本与其工作数据，索引见 `_agent/README.md` | 忽略 |
| `dist/` `.astro/` `node_modules/` `.pnpm-store/` | 构建与依赖 | 忽略 |

---

## 2. 内容资产盘点

| 文件 | 标题 | 日期 | 行数 | 字符 | 首页大卡 | 手稿页 | 图解 |
|---|---|---|---|---|---|---|---|
| `math-toolbox.md` | 数学工具箱：写概率推导之前该备好的六件事 | 2026-11-01 | 418 | 13.5k | – | – | 1（复用） |
| `probability-foundations.md` | 概率论基础：从公理到中心极限定理 | 2026-11-02 | 334 | 10.1k | – | – | 0 |
| `statistics-foundations.md` | 数理统计基础：估计、区间与检验 | 2026-11-03 | 339 | 10.0k | – | – | 0 |
| `proof-appendix.md` | 附录：公式与证明索引 | 2026-11-04 | 407 | 15.1k | – | – | 0 |
| `bandits-series-intro.md` | 系列导论：从一道暴雨预警，到假设检验与多臂老虎机 | 2026-11-06 | 439 | 11.7k | ✅ | – | 2 |
| `hypothesis-testing-and-estimation.md` | 假设检验与参数估计：两份讲义的中英对照精读笔记 | 2026-10-23 | 1599 | 35.2k | ✅ | 3 图 | 0 |
| `multi-armed-bandits-intro.md` | 多臂老虎机入门：从 Regret 到 Explore-Then-Commit | 2026-10-30 | 612 | 16.9k | – | 10 页 | 2 |
| `from-etc-to-ucb.md` | 从 ETC 到 UCB：遗憾分析、置信上界与 O(log n) | 2026-11-06 | 701 | 18.1k | – | 13 页 | 4 |
| `thompson-sampling.md` | 从 UCB 到 Thompson Sampling：贝叶斯学习、随机化与渐进最优 | 2026-11-13 | 658 | 21.2k | – | 14 页 | 7 |
| `reinforcement-learning.md` | 从多臂老虎机到强化学习：状态、MDP 与价值函数 | 2026-11-20 | 749 | 23.2k | – | 24 页 | 4 |
| `from-bellman-to-q-learning.md` | 从 Bellman 方程到 Q-learning：策略评估、值迭代与探索 | 2026-11-28 | 578 | 19.6k | – | 17 页 | 2 |
| `queueing-intro.md` | 排队论入门：服务器该快还是该多 | 2026-12-09 | 438 | 13.0k | – | 15 页 | 1 |
| `task-assignment-and-scheduling.md` | 任务分配与调度：JSQ、LWL、SITA 与 SRPT | 2026-12-14 | 492 | 16.1k | – | 17 页 | 1 |
| `ml-in-cybersecurity.md` | 机器学习与网络安全：威胁、隐私与六个前沿方向 | 2026-12-20 | 345 | 15.9k | – | 16 页 | 0 |

图片资产：`public/images/` 下共 **10 个目录、约 27.2 MB**
（`bandit-figures` 2.0 MB / 20 张 + `.keep`，`hypothesis-testing-and-estimation` 1.0 MB / 3 张，`multi-armed-bandits-intro` 2.2 MB / 10 张，`from-etc-to-ucb` 2.9 MB / 13 张，`thompson-sampling` 2.8 MB / 14 张，`reinforcement-learning` 2.9 MB / 24 张，`from-bellman-to-q-learning` 2.5 MB / 17 张，`queueing-intro` 5.0 MB / 18 张，`task-assignment-and-scheduling` 3.7 MB / 18 张，`ml-in-cybersecurity` 2.1 MB / 16 张）。

---

## 3. 逐篇摘要

### 3.0 前置三章（2026-11 新增）

**定位**：bandits 系列的地板。三篇按依赖顺序排：数学工具 → 概率论 → 数理统计。它们不是某节课的笔记，而是把前面几篇「用到了但没解释」的东西集中补齐，材料参照 DeGroot & Schervish 4th ed.（Ch.1–6 概率、Ch.7–9 统计）。

- `math-toolbox`：记号、求和与 $H_n$、三个对数不等式、$O/o/\Theta$、五个概率不等式（Markov / Chebyshev / Hoeffding / union bound / Jensen）、Stirling、KL 散度、速查表、六个坑。
- `probability-foundations`：概率公理与容斥、条件概率与贝叶斯（含基础率陷阱）、独立性（两两≠相互）、随机变量与 8 个常见分布表、期望/条件期望/指示函数、方差与协方差、LLN 与 CLT、与后文的接口表。
- `statistics-foundations`：参数模型与似然、抽样分布（$\chi^2/t/F$ 与 $n-1$ 的来历）、偏差与 MSE 分解、Fisher 信息与 Cramér–Rao、置信区间（正态 / Wilson / Hoeffding / 覆盖率读法）、检验与 Neyman–Pearson / p 值、Beta–Bernoulli 与 Normal–Normal 共轭、与 bandits 的接口表。

三篇之间用「上一篇 / 下一篇」硬链接串起来，结尾都指向下一章；导论 §7 的篇目表已同步为十篇。

### 3.1 导论 `bandits-series-intro`（系列 hub）

**定位**：用一个「三条暴雨预警只能信一条、且天天重来」的场景，把六篇笔记串成一条线。所有跨篇链接都从这里出发，**改系列结构时第一个要动的是这篇**。

**骨架**：`1 一个具体的早晨` → `2 第一层：这一次该不该信（假设检验）` → `3 第二层：长期该信谁（bandit/regret）` → `4 第三层：探索预算给多少（ETC→UCB）` → `5 第四层：如果世界会因为你的选择而改变呢（强化学习）` → `6 手算一次：亏到底亏多少` → `7 十篇笔记的地图` → `8 前置知识的最小集合`（期望/指示函数/O 记号/次高斯/两个尾界）→ `9 怎么读这个系列`

**关键数字**：第 5 节那个算例——2 臂、μ=(0.6,0.4)、ETC m=10、n=100，20 万次模拟得「押错 12.8%、平均 regret 4.05」。由 `scripts/sim/etc-worked-example.py` 复现。

**图**：`bandit-figures/arms-gaps.png`（臂的密度与间隙）。

---

### 3.2 第 1 篇 `hypothesis-testing-and-estimation`

**定位**：系列的地基，也是最长的一篇。把**两份讲义**（假设检验/分类、参数估计）对照着读，最后统一到同一个贝叶斯模板。

**骨架**：`0 先给结论` → `1 统一符号表` → `2 材料一：假设检验与分类`（约 730 行，含四格表、两类错误、似然比、Bayes 阈值、p 值）→ `3 材料二：参数估计`（约 400 行，含 MLE、MAP、置信区间）→ `4 两份讲义的联系：同一个贝叶斯模板` → `5 公式速查表` → `6 自测题（附答案要点）` → `7 一页纸记忆版` → `8 English Summary` → `附录：页码索引`

**特点**：唯一带「自测题」和「English Summary」的篇；公式也最多（行内约 484 处、块级 100 处，全站之最；第 4 篇是 299 + 17）。

**图**：`hypothesis-testing-and-estimation/doc1_p14_bayes_rule.png`、`doc1_p15_summary.png`、`doc1_p16_proof.png`（讲义截图，不是生成的）。

---

### 3.3 第 2 篇 `multi-armed-bandits-intro`

**定位**：把「反复决策 + 答案未知」形式化，定义 regret，并给出第一个算法 ETC。

**骨架**：`0 一条线看懂这十页` → `1 问题设定（learner vs environment）` → `2 目标函数：为什么落在期望上` → `3 均值、最优臂、次优间隙` → `4 Regret：把「亏了多少」写成公式`（含 4.3 的 log n 下界、4.4 的 $1/t$ 概率含义、4.5 分解公式）→ `5 ETC`（含 5.4 的 $O(n^{2/3})$ 讨论）→ `6 公式速查` → `7 术语` → `8 五个坑` → `9 一页纸记忆版` → `10 手稿原页`

**核心结论**：$R_n=\sum_{t}\Delta_{A_t}$；ETC 的探索是「定额预算」，因而被 $\min_j\Delta_j$ 绑死，最好的量级是 $O(n^{2/3})$，够不到 $\log n$。

**图**：`arms-gaps.png`（§3.4）、`one-over-t.png`（§4.4，曲线下面积 = $\ln n$）。

---

### 3.4 第 3 篇 `from-etc-to-ucb`

**定位**：给 ETC 算出 regret 界、指出它为什么不够好、用 UCB 修掉。

**骨架**：`0 十三页在做什么` → `1 先把 ETC 摆回来` → `2 ETC 的 regret 分析`（分解 → $(\star\star)$ 界 → 最优 $m$）→ `3 UCB：用置信上界替掉已知的 Δ`（乐观原理、index、$\delta=1/n^2$）→ `4 UCB 为什么有效`（$\mathrm{UCB}_i-\mu_i<\Delta_i$ 的停止判据）→ `5 UCB 的 regret 定理` → `6 实测对比` → `7 公式速查` → `8 术语` → `9 六个坑` → `10 一页纸记忆版` → `11 手稿原页`

**关键公式**：ETC 的 $R_n\le m\sum\Delta_i+(n-mk)\sum\Delta_ie^{-m\Delta_i^2/4}$，最优 $m=\lceil4\ln n/\Delta^2\rceil$；UCB1 的 $T_i\le16\log n/\Delta_i^2$，$R_n\le\sum16\log n/\Delta_i$。

**图**：`etc-timeline.png`（§1）、`etc-regret-vs-m.png`（§2.5，界的 U 形）、`ucb-intervals.png`（§4.1）、`regret-curves.png`（§6，贪心/ETC/UCB）。

---

### 3.5 第 4 篇 `thompson-sampling`

**定位**：前半给第 3 篇收尾（16 的来源、与 ETC 的胜负、常数 16→2），后半换贝叶斯世界观，落到 TS 与 $2\log n/\Delta_i$ 定理。

**骨架**：`0 十四页在做什么` → `1 先把上一篇收尾`（1.1 index 与宽度、1.2 定理、1.3 逐臂自适应 vs min gap、1.4 常数 16→2、1.5 实测对比）→ `2 换世界观`（被支配/可容许、先验 + 期望损失、序贯更新）→ `3 贝叶斯定理最小复习`（袋子例子、手算、一般形式）→ `4 TS`（主循环、随机化即探索、算法 1、Gaussian/Beta 更新）→ `5 凭什么好`（定理、与 UCB 对照、实测、收敛速度、边界、KL 视角）→ `6 三种算法对照` → `7 公式速查` → `8 术语` → `9 六个坑` → `10 一页纸记忆版` → `11 手稿原页`

**关键公式**：$A_t=\arg\max_i\theta_i(t),\ \theta_i\sim F_i(t)$；Gaussian 更新 $\mathcal N(\hat\mu_i,1/T_i)$（次高斯版 $\sigma^2/T_i$）；Beta 更新 $\mathrm{Beta}(1+\#1,1+\#0)$；定理 $R_n\le\sum2\log n/\Delta_i$，等于下界 $\log n/\mathrm{KL}$。

**图**：`etc-ucb-vs-gap.png`（§1.5）、`policy-loss.png`（§2.1）、`bayes-bag.png`（§3.1）、`ts-sampling.png`（§4.2）、`posterior-shrink.png`（§4.4）、`ts-vs-ucb.png`（§5.3）、`regret-over-logn.png`（§5.4）。

---

### 3.6 第 5 篇 `reinforcement-learning`（2026-11-20 新增）

**定位**：系列的转向处。前四篇的奖励分布**不随决策改变**；这一篇拆掉这条假设，把「状态」加回来，于是最优解从「哪条臂」变成「一张状态到动作的表」。24 页讲义只搭语言（状态/动作/转移/策略/MDP/V/Q/Bellman），**没有算法**，结尾是 to be continued。

**骨架**：`0 二十四页在做什么` → `1 只差一个状态`（在线学习三例、bandit 回顾、RL 定义、bandit 是单状态特例、应用清单）→ `2 四个对象与一个策略` → `3 目标与折扣`（两个目标函数、$\Sigma\gamma^t=1/(1-\gamma)$、有效视野）→ `4 4×3 网格手算`（$[3,3]$ 为什么 RIGHT、整张 $V^*$ 表）→ `5 四个难点` → `6 马尔可夫性`（定义、为什么要它、转移矩阵、一步/两步分布）→ `7 MRP 与状态值函数`（Bellman 展开、两状态例子 $6.90/6.21$、$\gamma=1$ 无解）→ `8 MDP`（$p^a$、$V^\pi$、Bellman 期望方程）→ `9 Q 函数`（$V$/$Q$ 关系、网格上的 $Q^*$ 表、backup 图）→ `10 贪心化`（$V^*=\max_aQ^*$、为什么循环、Bellman 最优方程、确定最优策略）→ `11 规划 vs 学习`（值迭代、$\gamma$-压缩、下一讲预告）→ `12 和前面四篇的接口` → `13 公式速查` → `14 术语` → `15 六个坑` → `16 一页纸记忆版` → `17 手稿原页`（24 张）

**关键公式**：$R(\infty)=\sum_t\gamma^t\mathbb E[r(a_t,s_t)]$；$V(s)=r(s)+\gamma\sum pV$；$V=(I-\gamma P)^{-1}r$；$V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(a,s)$；$Q^\pi(a,s)=r(a,s)+\gamma\sum p^aV^\pi$；$Q^*(a,s)=r(a,s)+\gamma\sum p^a\max_{a'}Q^*(a',s')$。

**图**：`rl-loop.png`（§1.2）、`discount.png`（§3.2）、`gridworld.png`（§4.3）、`backup.png`（§9）。

**两处容易写错的地方**（已经踩过并改对）：
- 网格图的数值必须**现算**：`_grid_value_iteration()` 在 `make-figures.py` 里，$\gamma=1$ 时 6 轮收敛到机器精度，$[3,3]=0.96$、$[1,1]=0.80$——正文里的手算与它对得上，改参数要一起改；
- 「贪心化 $Q^*$ 得到 $\pi^*$」是**自洽条件不是算法**，正文用「补」块明确说了这一点，别在后续文章里说成「一个算法」。

---

### 3.7 第 6 篇 `from-bellman-to-q-learning`（2026-11-28 新增）

**定位**：第 5 篇的续集，也是系列第二次转向。上一讲只写出「值满足一个方程」（那还是语言）；这一篇把方程变成算法，并拆掉「转移与奖励已知」这条假设。17 页讲义。

**骨架**：`0 十七页在做什么`（原页表）→ `1 策略评估`（$P^\omega$、$r^\omega$，合并成一个 MRP）→ `2 向量形式`（$(I-\gamma P)^{-1}r$ 为什么可逆、两状态手算、$O(n^3)$）→ `3 三条迭代路线`（DP / MC / TD 的偏差–方差账）→ `4 策略迭代`（$Q^\omega$、策略改进定理的一行证明、循环图、为什么停得下来）→ `5 最优方程`（$\sum_a\pi$ 换成 $\max_a$，线性变非线性）→ `6 贪心化`（$\pi^*=\arg\max Q^*$、确定最优策略的存在与不唯一）→ `7 值迭代`（压缩映射、$\gamma^k$、停止判据）→ `8 4×4 最短路径`（Silver 例子、$\gamma=1$ 的合法性）→ `9 已知 / 未知模型`（期望 → 一次采样、随机近似）→ `10 Q-learning`（TD target、三种读法、$\alpha$ 的条件、$\max$ 的过估计、deep Q）→ `11 ε-贪心`（乐观初始化与锁死、覆盖、$O(\varepsilon)$ 账单）→ `12 算法全貌`（off-policy / SARSA 对照）→ `13 和前面五篇的接口` → `14 公式速查` → `15 术语` → `16 六个坑` → `17 一页纸` → `18 手稿原页`（17 张）。

**关键公式**：$V^\omega=(I-\gamma P^\omega)^{-1}r^\omega$；$\omega_{\text{new}}(s)=\arg\max_aQ^\omega(a,s)$；$V_{k+1}(s)=\max_a[\bar r(a,s)+\gamma\sum_{s'}P(s'\mid s,a)V_k(s')]$；$\|\mathcal TV-\mathcal TV'\|_\infty\le\gamma\|V-V'\|_\infty$；$Q\leftarrow Q+\alpha\big(r+\gamma\max_{a'}Q(a',s')-Q\big)$。

**图**：`value-sweeps.png`（§8，复现讲义第 13 页的 $V_1\ldots V_7$）、`vi-convergence.png`（§7.2 与 §11 共用：左图几何收敛，右图 $\varepsilon$ 的账单）。

---

### 3.8 独立篇 `queueing-intro`（2026-12-09 新增）

**定位**：**不属于 bandits→RL 那条线**，是另一门课的内容（服务器集群 / 排队论）。它和前面十篇没有依赖关系，也不进 `knowledge-graph.ts`，所以正文末尾不会出现「本篇在拓扑中的位置」。共同点只有一个：都在讲「平均值不够，要看分布形状」——前面是尾概率，这里是变异性 $C_s^2$。

**骨架**：`0 十七页在做什么`（原页表）→ `1 一个队列的四个部件` → `2 五个量：λ、E[S]、μ、ρ、T` → `3 两个设计问题`（λ 翻倍时 μ 只要变成 $(1+\rho)$ 倍；2 倍速录像的论证）→ `4 吞吐量、开系统与闭系统`（$\lambda=N/(Z+\mathbb{E}[T])$）→ `5 变异性 $C_s^2$`（三张对照图）→ `6 Little 定律`（三个推论 + 利用率定律）→ `7 Kendall 记号` → `8 单服务器`（D/D/1、M/M/1、M/G/1 的 P-K）→ `9 多服务器`（M/M/k 的 Erlang C；三种架构；比值 $P_Q+k(1-\rho)$）→ `10 高变异时结论反转`（可抢占的追问；SJF 一句）→ `11 公式速查` → `12 术语` → `13 六个坑` → `14 一页纸` → `15 手写原页`（15 张，16–17 为空白页）。

**关键公式**：$\rho=\lambda\mathbb{E}[S]$；$\mathbb{E}[T]=1/(\mu-\lambda)$；$\mathbb{E}[T_{\mathrm Q}]=\frac{\rho}{1-\rho}\mathbb{E}[S]\frac{1+C_s^2}{2}$；$\mathbb{E}[N]=\lambda\mathbb{E}[T]$；$\mathbb{E}[T_{\mathrm{M/M/}k}]/\mathbb{E}[T_{\mathrm{M/M/}1}]=P_Q+k(1-\rho)$。

**图**：`queueing-tradeoffs.png`（三联：变异性 / 一快 vs 多慢 / 高变异反转）。前两联是闭式（P-K 与 Erlang C），第三联是 `_sim_mgk()` 的 FCFS 仿真（$8\times3\times10^4$ 个任务，误差棒 ±2 SE）——**改公式要同时改仿真，否则三条曲线对不上**。

**两处要留神**：
- 笔记第 3 页的 Q1 只给了选项、没给答案。正文补了推导：保 $\mathbb{E}[T]$ 不变需要 $\mu'=(1+\rho)\mu$，即 **(c) 翻倍以下**（不是「翻倍」）；
- 笔记第 14 页的 M/M/k 公式写成 $(1/\lambda)P_Q\frac{\rho}{1-\rho}+1/\mu$，与「$P_Q/(k\mu(1-\rho))$」等价（因为 $\rho=\lambda/(k\mu)$），别当成两个不同的式子。

**两处容易写错的地方**（已经踩过并改对）：
- §8 那个例子取 $\gamma=1$，与讲义「$0\le\gamma<1$」冲突——合法性来自**没有正环**（每步 $-1$ 且终点吸收），正文用补块讲了；把奖励换成 $+1$ 立刻发散。
- `vi-convergence` 左图故意不用 4×4 网格：网格最多 6 步到终点，7 轮后表就精确收敛，看不出 $\gamma^k$ 的几何衰减，所以换成「单状态自环」。右图量的是 $\varepsilon$ 的**执行代价**（平均步数），不是「学不到」——零初始化的贪心在负奖励下其实会自己探索。

### 3.9 独立篇 `task-assignment-and-scheduling`（2026-12-14 新增）

**定位**：接 `queueing-intro`（Lecture 8）。那篇问「一个队列会长多长」，这篇把队列拆成 $k$ 条，问两件事——**派给谁**（task assignment）和**先做谁**（scheduling）。同样脱胎于那门课外线，不进 `knowledge-graph.ts`，正文没有「本篇在拓扑中的位置」。

**骨架**：`0 十七页在做什么`（原页表）→ `1 农场长什么样`（$M/G/k$ 的理想 vs 分队列的现实；四条假设）→ `2 四个不看大小的策略`（Random / RR / JSQ / $M/G/k$ 与排序）→ `3 LWL 与 SITA`（剩余工作量最少；按大小分段；总排序 LWL = $M/G/k$ > JSQ > RR > Random，SITA 不确定）→ `4 换题目`（work-conserving、slowdown、公平）→ `5 FCFS = LCFS = Random`（定理 + 方差排序）→ `6 SJF`（公式与 $\mathbb{E}[S^2]$ 的局限）→ `7 PS`（$\mathbb{E}[T(x)]=x/(1-\rho)$；slowdown 对照表）→ `8 PLCFS`（同性能、抢占少）→ `9 PSJF 与 SRPT` → `9.5 一张图` → `10 公式速查` → `11 术语` → `12 六个坑` → `13 一页纸` → `14 手写原页`（17 张）。

**关键公式**：$\rho_x=\lambda\mathbb{E}[S\mathbf 1_{\{S\le x\}}]$；$\mathbb{E}[T_{\mathrm Q}^{\text{SJF}}(x)]=\frac{\lambda}{2}\frac{\mathbb{E}[S^2]}{(1-\rho_x)^2}$；$\mathbb{E}[T(x)]^{\mathrm{PS}}=\frac{x}{1-\rho}$，故 $\mathbb{E}[\text{slowdown}(x)]^{\mathrm{PS}}=\frac{1}{1-\rho}$；$\mathbb{E}[T(x)]^{\text{PSJF}}=\frac{x}{1-\rho_x}+\frac{\lambda}{2}\frac{\mathbb{E}[S^2\mathbf 1_{\{S\le x\}}]}{(1-\rho_x)^2}$；$\mathbb{E}[T]^{\text{SRPT}}\le\mathbb{E}[T]^{\text{PSJF}}$。

**图**：`scheduling-tradeoffs.png`（两联，全闭式，无仿真）。左：slowdown 随作业大小，FCFS 为 $1+\lambda\mathbb{E}[S^2]/(2x(1-\rho))$（$x\to0$ 时发散），PS 是水平线 $1/(1-\rho)$；右：$\mathbb{E}[T]/\mathbb{E}[S]$ 随 $\rho$，PS 与两条 FCFS（$C_s^2=10$ 与 $0.25$）。脚本里是 `fig_scheduling()`，`--only scheduling` 可单独重画，输出目录是 `public/images/task-assignment-and-scheduling/`。

**两处要留神**：
- 讲义对 SITA vs LWL 的结论是「**不明确，取决于 $G$**」，别写成「SITA 一定更差」；SITA 的优势在隔离性（尾延迟），平均值看不见。
- PS 的平均响应时间在 $C_s^2\ge1$ 时**任何负荷**都优于 FCFS（$1/(1-\rho)$ 与 $1+\rho(1+C_s^2)/(2(1-\rho))$ 一比即得），它输的场合是 $C_s^2<1$；PS 真正的代价落在**大作业**身上——所有人一律慢 $1/(1-\rho)$ 倍。写「PS 在低负荷时更慢」是错的。

### 3.10 独立篇 `ml-in-cybersecurity`（2026-12-20 新增）

**定位**：Lecture 10a（讲者 Osman Yağan，CMU），和前两篇排队论没有依赖——是这门课的「广度」一讲：整讲没有公式，只有一张清单和六个方向。不进 `knowledge-graph.ts`，正文没有「本篇在拓扑中的位置」。

**骨架**：`0 十六页在做什么`（原页表）→ `1 什么是网络安全`（一句话定义、prevent/detect/respond、六个组成部分；批注：加密是前两道防线失守时的止损）→ `2 现状：八个压力`（勒索软件、攻击面、云、自主与 AI、人才缺口）→ `3 六个方向` → `4 AI 与安全双向`（AI for cybersecurity / cybersecurity for AI；对抗样本 → 需要 robust AI）→ `5 数据隐私`（三类问题；差分隐私、隐私-效用权衡、联邦学习只传梯度）→ `6 零信任`（MFA、分段、加密；内部威胁、横向移动、把泄露影响降到最小）→ `7 基础设施韧性`（智能电网/管道/制造/交通/金融；互相依赖）→ `8 社会安全`（错误信息、变异与外溢、极化）→ `9 量子`（现有加密靠计算不可行）→ `10 人才缺口`（US 314,000 / 全球 350 万；六种岗位）→ `11 术语` → `12 六个容易想反的地方` → `13 一页纸` → `14 原幻灯片`（16 张）。

**特点**：全篇 KaTeX **0 处**，是本站唯一一篇纯概念笔记。整理以幻灯片原文为准，手写批注单独引出来（不混进正文）。

**两处要留神**：
- **Lecture 10 没有另起一篇**：它的 6 页手写稿与 Lecture 9 第 12–17 页是同一套内容（只有分页不同，逐页比对过：第 10 页 PDF 的 1–3 页对应 Lecture 9 的 12–14 页、4–6 页与 15–17 页像素一致；第 10 页 PDF 的 7–12 页是空白），已经写在 §3.9。若以后要把「调度策略」拆出来单独成篇，应当**从 §3.9 迁出**而不是复制一份。
- 第 5 页那句「网络犯罪成本 2025 年达 10.5 万亿美元/年」是幻灯片上的数字，不是本站结论；引用时注明出处与年份。

---

## 4. 写作约定（改文前必读）

1. **公式只用 `$...$` 与 `$$...$$`**。`\(...\)` / `\[...\]` 会原样漏成纯文本（2026-10-24 踩过一次，全文 384 处）。
2. **表格单元格里的公式也用 `$...$`**，公式内的竖线写 `\mid`，不要写裸 `|`（会切断表格）。
3. **每张图下面配一段 `*看图要点*`**，用斜体，逐条说明「看见什么 → 说明什么」。这是全站统一的做法，别只丢图。
4. **每篇开头有引用块**：材料来源、和上一篇的关系、符号约定、`**系列位置**：第 N 篇` + 前后篇链接。新增篇目时，**旧篇的这条也要一起改**。
5. **正文里的「补：…」引用块**用来放延伸解释（为什么常数是 4、为什么是 KL、为什么下界不能画成曲线）。这类块是本站的主要解释手段。
6. **每篇结尾五件套**：公式速查 / 术语对照 / 容易踩的坑 / 一页纸记忆版 / 手稿原页。
7. 中文用「」，不用英文直引号；数字与英文两侧留空格；`$O(\log n)$` 这类行内公式前后不加空格以外的标点。

---

## 4.5 证明附录

`proof-appendix.md` 把「正文只留结论、推导集中归档」做实：A 分析工具（4 条）、B 概率不等式（10 条）、C 期望与方差（4 条）、D 数理统计（8 条）、E 序贯决策（7 条，E7 是 2026-11-20 为第 5 篇加的值迭代 $\gamma$-压缩），F 节列出**不证的结论与理由**（CLT、Berry–Esseen、Lai–Robbins、Azuma、GLM 渐近）。

每条固定四段：条件 / 结论 / 证明 / 用在哪。正文里凡是「引用不证」的结论都要链到这里；附录每条也要标出它在哪一节被用到。

**新增条目时**：编号顺延（E8…），标题里不要放公式——KaTeX 会改写标题，锚点跟着变。第 5 篇引的那条锚点实测是 `#e7-值迭代的收敛性γ-压缩`。

**锚点提醒**：KaTeX 会改写含公式的标题，实际 id 往往不是手算的那个（如 `43-定量tiδi216logn`、`22-χ2tf`）。写链接前先 build，再从 `dist` 里抄 id；CI 的 `check-anchors.mjs` 会挡住坏链接。

## 5. 图解系统

- 生成脚本：`scripts/figures/make-figures.py`（18 张，Ink & Paper 配色，固定随机种子）
- 逐图说明：`scripts/figures/README.md`（slug → 文件 → 用在哪一节 → 想说明什么）
- 输出：`public/images/bandit-figures/`（整套系列共用的图仓，第 5 篇的四张也在里面）
- 参数：`--only <slug>`、`--out <dir>`、`--lang en`、`--trials`、`--seed`
- 依赖：`scripts/figures/requirements.txt`（matplotlib + numpy）；中文标注缺字体时自动退回英文
- **改图流程**：`--out .figs` 先出草稿 → 用 `read_image` 目视核对 → 确认后复制进 `public/images/bandit-figures/`（这一步需要 `danger-full-access`，沙箱默认禁止写 `public/`）→ 重跑一次做逐像素比对
- 数值实验脚本：`scripts/sim/etc-worked-example.py`（12.8% / 4.05）、`scripts/sim/bandit-sim.py`（三场景）
- **第 5 篇的四张图**：`rl-loop` / `gridworld` / `discount` / `backup`。前两张是示意图（画框、箭头），后两张是算出来的——`_grid_value_iteration()` 与 `fig_discount` 里的值迭代都是现算的，网格世界的参数（障碍、终点、$-0.04$）写在文件顶部常量里，**改一处就要改正文的手算数字**。
- **第 6 篇的两张图**：`value-sweeps`（4×4 最短路径的 $V_1\ldots V_7$，`_sp_values()` 现算，复现讲义第 13 页）与 `vi-convergence`（左：单状态自环的 $\gamma^k$ 衰减；右：$\varepsilon$-贪心的执行代价）。这两个都只有图和公式对得上才成立，**改 `_sp_next` / `_sp_values` 就会同时改正文里的手算数字**。
- **排队论那一篇**：`queueing`（三联）。前两联用闭式：`_mg1_normalized_load()`（P-K）与 `_mmk_rt_normalized()`（Erlang C 的 `_erlang_c()`）；第三联用 `_sim_mgk()` 做 FCFS 仿真（对数正态服务时间，$C_s^2=100$，8 批 × 3 万任务，误差棒 ±2 SE）。它输出到 `public/images/queueing-intro/`（不是 `bandit-figures`），因为这篇不属于 bandits 系列。

> 注意：图里的结论都经过实测核对，**不要凭印象改注释里的数字**。第 4 篇有两次是「先写结论、再跑仿真，结果仿真不同意」——最后改的是文字，不是数据。

---

## 6. 验证与发布

| 目的 | 做法 |
|---|---|
| 看构建是否成功 | `node scripts/check/wait-run.mjs <sha>` 或 `node scripts/check/poll-run.mjs`（GitHub API） |
| 检查线上文章 | `node scripts/check/live-post.mjs <slug> [slug…]`（页面状态、图片逐张验 200、KaTeX 数量、残留定界符、首页与归档收录） |
| 站内链接是否全可达 | `node scripts/check-anchors.mjs dist`（**已接进 CI**，build 后跑；坏一条就 red） |
| 本地无法用 `web_fetch` | 本站域名解析到 198.18.x（TUN 假 IP），一律用 `node` 的 `fetch` 走 `scripts/check/*.mjs` |
| 本地构建 | `node node_modules/astro/astro.js build`（没有 `.bin`，要走这个入口）。沙箱下会 `spawn EPERM`（Vite 的 realpath 优化），需要一次 `danger-full-access`；同理 `npm install` 也要提权 |
| 构建后少了几篇 | **先删 `node_modules/.astro/data-store.json`**（Astro 内容层缓存）。2026-11-20 就撞过一次：画面显示 8 篇、缓存文件停在 11-13，删掉重建立刻恢复 10 篇。CI 每次 `npm ci` 是全新的，不会遇到 |
| 锚点校验 | build 后逐条比对 `src/data/knowledge-graph.ts` 里的 `href` 与 `dist` 里的 `id` |

---

## 7. 已知缺口 / 可补充的方向

**内容**
1. **RL 主线停在 Lecture 7**：第 6 篇收在 Q-learning 与 off-policy（17 页），最自然的续篇是 TD($\lambda$) / SARSA / policy gradient 与函数逼近（deep Q 只在第 10 节点了一句）；再往后是非平稳 bandit、Lai–Robbins 完整证明、KL-UCB。**Lecture 8、9 已处理**，但它们讲的是排队论与调度、不属于这条主线，各自独立成篇（`queueing-intro` 见 §3.8，`task-assignment-and-scheduling` 见 §3.9）。**Lecture 10 是 Lecture 9 第 12–17 页的手写版**（同六页、只是分页不同，内容已在 §3.9 里），**Lecture 10a 是网络安全概览**，单独成篇（`ml-in-cybersecurity` 见 §3.10）。Lecture 11 及以后尚无材料。
2. **下界只有一句话**：第 4 篇 §5.5 用 KL 视角解释了常数 2，但**没有证明** Lai–Robbins。若要补，最自然的位置是第 4 篇 §5 末尾加一节，或单独成一篇。
3. **第 1 篇（假设检验）与 bandits 的连接偏薄**：只在导论第 2 节和该篇第 4 节各提了一次「同一条贝叶斯模板」。可以把导论里那个「四格表 → regret」的桥写实一点。
4. **没有「系列页」**：目前靠导论当 hub。若篇目继续增加，值得加一个 `/series/` 页面或在 `/posts/` 顶部分组。
5. **站内没有搜索**；标签页是自动生成的，但标签体系没有统一（`多臂老虎机` 出现在 4 篇，`Regret` 出现在 3 篇，第 5 篇新加了 `强化学习` / `MDP`）。
6. **第 5 篇没有一节讲「部分可观测」**：只在 §6.2 的补块里提了一句 POMDP，因为讲义本身停在 MDP。若后续讲 POMDP 或 belief state，可以从这里接。

**工程**
7. **手稿页体积偏大**：每篇 2–3 MB 的 JPEG（第 5 篇 24 页 2.9 MB）。若要优化，可换 WebP（视觉无损，约省 40%）或加 `loading="lazy"`。
8. **scratch 已归位（2026-12-09 整理）**：原来的 `work/` 目录已拆掉——CI 状态查询与线上体检进了 `scripts/check/`（`wait-run.mjs` / `poll-run.mjs` / `live-post.mjs`），「PDF → 手稿页」进了 `scripts/pdf/`（`pdf-extract.py` + `pages-to-jpg.py`，用法见那里的 README），其余 100 个一次性脚本归档在 `_agent/tmp/work-2026-12/`（已 gitignore，随时可删）。
9. **`refs/` 是本地参考资料（已 gitignore）**：目前有一本 DeGroot《Probability and Statistics》（911 页，含文本层）。前置三章已按它 Ch.1–9 的框架组织；后续若写贝叶斯或回归，可以直接从 Ch.7–9、Ch.11 取材料。
10. **拓扑页的节点数是手写的**：导论 §7 里写死「60 个知识点」，`PostsMap` 的图注里也写死「60 个节点」，改 `src/data/knowledge-graph.ts` 的 `NODES` 后要同步这两句（`/map/` 页本身用的是 `NODES.length`，不会错）。
11. **每篇开头没有「本节的拓扑位置」小图**：目前只有导论、以及六篇系列正文顶部的一行「在拓扑中的位置」。若想每篇都有一张局部子图，可以在 `knowledge-graph.ts` 里给节点加 `post` 字段再按篇滤一遍。
12. **渲染手稿页的办法**：`_agent/tmp/py/lib` 里有一套手工解包的 PyMuPDF（`import pymupdf`，2.2 版），把 `sys.path` 指过去就能按 130 DPI 出图（脚本见 `_agent/tmp/render_slides8.py`；可复现的那份在 `scripts/pdf/pdf-extract.py`，会自己找这个目录）。系统里的 matplotlib 3.11.2 可直接用。临时脚本统一放 `_agent/tmp/`：只要所在目录里有个 `inspect.py`，`python xxx.py` 就会报 `module 'inspect' has no attribute 'signature'`（曾经就踩过）。
13. **排队论那篇之后可以接的**：M/M/1 的队列长度分布、SJF 的期望延迟证明、M/G/k 的 Allen–Cunneen 近似、以及 heavy-traffic 下把 $C_a^2$ 也写进来的 Kingman 公式。
14. **调度那篇之后可以接的**：LWL 与 $M/G/k$ 派到同一台服务器的严格证明（讲义只给了 claim，正文用仿真验证的思路带过）、SRPT 在重尾分布下的期望延迟闭式、copy-on-write 式的 replication/dispatching（讲义第 6 页 NOTE 提了一句，是个开放的工程方向）、以及「预测作业大小」本身的成本模型——主结论说抢占比预测更有用，但这个比较还没被写成公式。

---

## 8. 常见改动的操作清单

**加一篇新笔记**
1. `src/content/posts/<slug>.md`，frontmatter 至少 `title/description/date/tags`；
2. 图片放 `public/images/<slug>/`；
3. 开头写「材料 / 和上一篇的关系 / 符号 / 系列位置」四行引用块；
4. 结尾补五件套；
5. **回来改导论**：描述、入口段、第 7 节的地图与篇目表、第 9 节的阅读路线；**若插入新的一层，还要给后面所有节号 +1**（2026-11-20 加「第四层」时就是 5→6 … 8→9，顺带把 `knowledge-graph.ts` 里指向导论的 `#71-` / `#72-` 改成 `#81-` / `#82-`）；
6. 若在系列中间插入，改前后两篇的「系列位置」；
7. 若这一篇要单独出现在 `/map/`：往 `NODES` 加节点、往 `CHAPTERS` 加一章；「十篇怎么走」那张图由 `PostsMap.astro` 直接从 `CHAPTERS` / `CHAPTER_EDGES` 渲染，**只需在组件的 `LANES` 里把新章节 id 排进对应泳道**（超过 4 个就要加列宽或换行），不需要重跑任何脚本。

**加一张图解**
1. 在 `scripts/figures/make-figures.py` 加函数 → 注册进 `FIGURES`；
2. `python scripts/figures/make-figures.py --out .figs --only <slug>` 出草稿并目视核对；
3. 复制进 `public/images/bandit-figures/`（需提权）；
4. 文章里 `![alt](/images/bandit-figures/x.png)` + `*看图要点*`；
5. 更新 `scripts/figures/README.md` 的表与张数。

**加 / 改一个拓扑节点**
1. `src/data/knowledge-graph.ts`：往 `NODES` 加一项（`id/label/track/stage/href/note`），往 `EDGES` 加依赖边（`req` 前置 / `use` 使用 / `contrast` 对照 / `template` 同模板）；
2. **边的两端 stage 必须左小右大**，否则线会往回画；
3. `href` 指向某一节的锚点，锚点由标题自动生成，**标题里有公式时别手写锚点**：KaTeX 会改写标题文本，实际 id 往往变成 `73-o-与渐近记号`、`43-定量tiδi216logn` 这种。正确做法是先 build，再在 `dist/posts/<slug>/index.html` 里搜 `<h2 id=`，抄真实 id；
4. 改完 build 一次，跑一遍「锚点全量校验」（读 `dist` 里的 html，逐个 `href` 查 `id="…"` 是否存在）。
5. **节点的「归属篇目」由 `href` 决定**：`postSlugOf()` 从 `href` 里取 `/posts/<slug>/`，`subgraphFor()` 再把该篇节点与 1–2 级前置一起取出。所以把某个节点的 `href` 从一个章节挪到另一个章节，会同时改变它出现在哪一篇的子图里（`bigo`、`tail`、`kl` 就是这样从导论/第 4 篇挪到数学工具箱的）。
6. **每篇正文的子图是自动的**：`PostLayout` 末尾渲染 `<KnowledgeMap post={post.id} compact />`，先取 2 级前置，节点超过 18 个就退回 1 级。朱砂色填充的是「本篇直接讲」的节点。**新增一篇带节点的文章不需要改 PostLayout**，往 `NODES` 加节点即可。
7. **导论很特殊**：`PostLayout` 里当 `post.id === "bandits-series-intro"` 时渲染 `<PostsMap />`，`/map/` 的「篇与篇之间」用同一个组件的 `wide` 模式。这张「十篇怎么走」**写在组件里**（`src/components/PostsMap.astro`）：泳道、坐标、连线都在组件顶上那几个常量里，盒子上的文字与链接来自 `CHAPTERS`，箭头来自 `CHAPTER_EDGES`。2026-11-27 一度改成 archify 生成，但它的宽高比门槛（≥1.55）和 8px 标签的可读性下限互相打架，每次改篇目都要重跑两步流水线，2026-11-28 删掉了；现在加一篇只需改 `LANES` 与 `CHAPTERS`，build 即可。

**改公式/文字**
- 只动 `.md`，push 即可；CI 会自动重建。
- 改完建议跑一次 `node scripts/check/live-post.mjs <slug>` 确认没有残留定界符、图片没丢。
