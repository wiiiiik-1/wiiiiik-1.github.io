---
title: "从 Bellman 方程到 Q-learning：策略评估、值迭代与探索"
description: "接续 Lecture 6：上一讲把「往后能拿多少」写成 V 与 Q，并把无限和折成一步。这一讲把它变成算法——给定策略怎么算出值（线性方程组 → 矩阵求逆 → 迭代），算出值怎么改进策略（策略迭代），一个 max 怎么把线性方程组变成非线性方程组（Bellman 最优方程），以及模型根本不知道时怎么用一次采样替掉期望（值迭代 → Q-learning → ε-贪心）。"
date: 2026-11-27
tags: ["强化学习", "动态规划", "值迭代", "Q-learning", "学习笔记"]
featured: false
lang: "zh-CN"
---

> **材料**：17 页讲义幻灯片 + 手写批注，*Reinforcement Learning Ct'd*（CMU 18-661 Introduction to Machine Learning，Fall 2022，Lecture 7）。原页 1–17 的扫描在文末。
> **和上一篇的关系**：上一讲停在 Bellman 方程——「无限和 = 一步 + 剩下的无限和」。那还只是**一个方程**；这一讲把它变成**算法**：解它（策略评估）、用解去改进策略（策略迭代）、把 max 塞进去（最优方程）、在不知道模型时用采样替掉期望（Q-learning）。
> **符号沿用手稿**：$s$ 状态、$a$ 动作、$P(s'\mid s,a)$ 转移概率、$\bar r(a,s)=\mathbb E[r(a,s)]$ 期望即时奖励、$\gamma$ 折扣、$\pi$（手稿也写作 $\omega$）策略、$V^\pi,Q^\pi$ 与 $V^*,Q^*$、$\alpha$ 学习率、$\varepsilon$ 探索率。手稿里 $r(a,s)$ 的参数顺序是「动作在前」，与上一讲一致。
>
> **系列位置**：第 6 篇，也是这条线第二次转向——第 5 篇把「状态」加进来，这一篇把「**模型已知**」这条假设也拆掉。前五篇见 [系列导论](/posts/bandits-series-intro/)、[多臂老虎机入门](/posts/multi-armed-bandits-intro/)、[从 ETC 到 UCB](/posts/from-etc-to-ucb/)、[从 UCB 到 Thompson Sampling](/posts/thompson-sampling/)、[从多臂老虎机到强化学习](/posts/reinforcement-learning/)。

---

> **在拓扑中的位置**：[知识拓扑](/map/) 里「策略评估与改进」「值迭代与无模型学习」两列；前置是 [从多臂老虎机到强化学习](/posts/reinforcement-learning/) 的 $V$、$Q$ 与 Bellman 方程。

## 0. 十七页在做什么：从「一个方程」到「一个算法」

```text
第 1–3 页    状态 / 动作 / 奖励 / 转移：把 MDP 的五元组摆齐
   ↓
第 4–7 页    策略评估：给定 π，V^π 满足线性方程组 → 矩阵求逆 O(n³)
   ↓         解不起怎么办：动态规划 / 蒙特卡洛 / 时序差分
第 8 页      Bellman 期望方程（V 与 Q 互相定义的那一对）
   ↓
第 9 页      用 V 改进策略：argmax Q^ω → 策略迭代
   ↓
第 10–11 页  把 max 塞进去：Bellman 最优方程 → 贪心化 Q* 得到 π*
   ↓
第 12–13 页  值迭代与 4×4 最短路径例子（逐轮扫表）
   ↓
第 14–15 页  模型未知：把期望换成一次采样 → Q-learning
   ↓
第 16–17 页  ε-贪心与算法全貌；off-policy
```

| 原页 | 主题 |
|---|---|
| 1 | 标题：Lecture 7，Reinforcement Learning Ct'd |
| 2 | 状态空间 $S$：游戏快照、物体位置、各地点的人车数；奖励依赖状态 |
| 3 | 动作空间 $\mathcal A(t)$、奖励 $r(a,s)$、转移 $s(t+1)\sim\sigma(a,s)$ |
| 4 | 分隔页：MDP and Bellman Equation |
| 5 | 策略评估的第一步：$P^\omega(s'\mid s)$、$r^\omega(s)$，合起来是一个 MRP |
| 6 | 固定策略下的 Bellman 方程，逐状态与向量两种写法 |
| 7 | 矩阵求逆 $V=(I-\gamma P)^{-1}r$；$O(n^3)$；大连通时的三条迭代路线 |
| 8 | MDP 的 Bellman 期望方程：$V^\pi=\sum_a\pi(a\mid s)Q^\pi$，$Q^\pi=\mathbb E r+\gamma\sum P V^\pi$ |
| 9 | 用状态值改进策略：$Q^\omega>V^\omega$ 就先走那一步；策略迭代 |
| 10 | Bellman 最优方程：$V^*=\max_aQ^*$、$Q^*=\mathbb E r+\gamma\sum P V^*$ |
| 11 | 贪心化：$\pi^*(s)=\arg\max_aQ^*(a,s)$；表格型 MDP 有确定最优策略 |
| 12 | 值迭代：先算 $Q_{k+1}$，再取 max 得 $V_{k+1}$；$V_k\uparrow V^*$ |
| 13 | 例子：4×4 最短路径，逐轮扫表（David Silver 课程幻灯片） |
| 14 | 已知模型 vs 未知模型：值迭代的目标 vs Q-learning 的样本目标 |
| 15 | Q-learning 更新式；$\alpha$ 是学习率；deep Q-learning |
| 16 | 探索还是利用：贪心、随机、$\varepsilon$-贪心 |
| 17 | Q-learning 算法全貌；**off-policy** |

一句话概括这十七页：**上一讲证明了「值满足一个方程」，这十七页在问「怎么解这个方程，以及解不出来时怎么办」。**

## 1. 策略评估：给定策略，值是多少

### 1.1 把策略烧进转移

固定一个**确定**策略 $\omega$（随机策略只是多一层求和，本质一样）。在状态 $s$ 里动作已经定了：$a=\omega(s)$。于是两个对象可以合并：

$$
P^\omega(s'\mid s)=P\big(s'\mid s,\omega(s)\big),
\qquad
r^\omega(s)=\bar r\big(\omega(s),s\big).
$$

**动作消失了。** 剩下的 $(P^\omega,r^\omega)$ 只是一个**马尔可夫奖励过程**（MRP）——上一讲第 7 节算过的那类东西：状态之间照旧流转，每个状态给你发一份奖励，没有「选」这个动作。

这一步值得停一下：**策略评估把一个决策问题降级成了一个预测问题**。这也是整篇的结构来源——先把「选」消掉、把「值」算出来，再看怎么用值把「选」改好。

### 1.2 一条式子

从 $s$ 出发、永远按 $\omega$ 走，能拿到的折扣回报期望是

$$
V^\omega(s)=r^\omega(s)+\gamma\sum_{s'}P^\omega(s'\mid s)\,V^\omega(s').
$$

右边两项分别是「现在拿多少」与「下一个状态平均能拿多少」——注意 $r^\omega(s)$ 是**一步**奖励，不是折扣和；折扣只发生在「将来的价值」那一项上。

把它和上一讲第 7 节的 MRP 方程对一下：一模一样。所以这一页没有新数学，只有「把动作消掉」这一个动作。

## 2. 向量形式：解一个线性方程组

上式对每个状态都成立，写成向量就是

$$
\mathbf V^\omega=\mathbf r^\omega+\gamma P^\omega\mathbf V^\omega
\quad\Longrightarrow\quad
(I-\gamma P^\omega)\mathbf V^\omega=\mathbf r^\omega .
$$

于是

$$
\boxed{\ \mathbf V^\omega=(I-\gamma P^\omega)^{-1}\mathbf r^\omega\ }
$$

**为什么一定可逆**：$P^\omega$ 是随机矩阵（每行和为 1），所以它的谱半径 $\rho(P^\omega)\le1$，$\gamma<1$ 时 $\rho(\gamma P^\omega)\le\gamma<1$。这时 Neumann 级数收敛：

$$
(I-\gamma P)^{-1}=I+\gamma P+\gamma^2P^2+\cdots
$$

而右边逐项读就是「一步的奖励 + 两步的 + 三步的……」，正好是折扣回报的定义。**求逆就是在把这条无穷级数求和。**

### 2.1 手算一个两状态例子

设 $\gamma=0.9$，两个状态、策略已固定：

- 在 $s_1$：拿 $1$，然后一半概率留在 $s_1$、一半去 $s_2$；
- 在 $s_2$：拿 $0$，然后一定留在 $s_2$。

方程是

$$
V_1=1+0.9\left(\tfrac12V_1+\tfrac12V_2\right),
\qquad
V_2=0+0.9\,V_2 .
$$

第二式立刻给出 $V_2=0$（在 $s_2$ 里永远拿 0，值当然是 0）。代回第一式：

$$
V_1=1+0.45V_1\ \Longrightarrow\ V_1=\frac{1}{1-0.45}=1.818\ldots
$$

用矩阵算也一样：$I-\gamma P=\begin{pmatrix}1-0.45&-0.45\\0&0.1\end{pmatrix}$，求逆后乘 $\mathbf r=(1,0)^\top$ 得到同一个数。

> **顺带一个检查**：$V_1$ 的闭式是 $\frac{1}{1-0.9/2}$，分母是「漏出去的概率」。如果留在 $s_1$ 的概率更高，分母更小、值更大——**值的分子是奖励，分母是「离开这一层的能力」**。这个直觉在 UCB 那篇里也出现过（$\ln n/\Delta_i$ 的分母是间隙），不是巧合。

### 2.2 代价：一次 n³ 的矩阵求逆

矩阵求逆是 $n^3$，$n$ 是状态数。$n=10^4$ 时 $10^{12}$ 次浮点运算——单机要跑几小时；$n$ 是围棋的合法局面数时，这台机器根本不存在。

手稿在第 7 页右侧写了三条替代路线，这是第 3 节的内容。

## 3. 解不起怎么办：三条路线

三条路线都放弃「一次解完」，改成**反复扫一张表**。区别只在于「用什么估计下一个状态的值」：

| 方法 | 用什么替代 $V^\omega(s')$ | 需要模型 $P$ 吗 | 偏差 | 方差 |
|---|---|---|---|---|
| 动态规划（DP） | 表里**当前**的估计 $V_k(s')$，再对 $s'$ 求和 | 需要 | 无（只是没算完） | 无 |
| 蒙特卡洛（MC） | 跑完一整条轨迹，用实际折扣回报 | 不需要 | 无 | 大（整条轨迹的随机性都进来了） |
| 时序差分（TD） | 走**一步**，用 $r+\gamma V_k(s')$ | 不需要 | 有（$V_k$ 还没算准） | 小（只有一步的随机性） |

上一讲第 11 节「规划与学习」那张对照表说的就是这件事，这里补上代价：**DP 拿「需要模型」换「没有方差」，MC 拿「大方差」换「不需要模型」，TD 两头各让一步。**

$n$ 不太大、模型又已知时（比如下一节的 4×4 网格），DP 是性价比最高的；模型未知时只剩 MC 与 TD，而 TD 通常更快——这也是下一讲要展开的题目。

## 4. 用值改进策略：策略迭代

现在假设 $V^\omega$ 已经算出来了（用求逆或用 DP 扫）。**问题：这个策略好吗？**

问法要具体：在状态 $s$ 里，如果把第一步换成别的动作 $a$、之后**仍旧**按 $\omega$ 走，会更好吗？这正是 $Q$ 函数的用武之地（上一讲第 9 节）：

$$
Q^\omega(a,s)=\bar r(a,s)+\gamma\sum_{s'}P(s'\mid s,a)\,V^\omega(s').
$$

比较的对象是 $V^\omega(s)=\sum_a\pi(a\mid s)Q^\omega(a,s)$——也就是「按策略平均」的那个值。于是

$$
Q^\omega(a,s)>V^\omega(s)
\quad\Longrightarrow\quad
\text{先走 }a\text{ 这一步，能把期望回报抬高。}
$$

把每个状态里最值得先走的那一步挑出来，就得到新策略

$$
\omega_{\text{new}}(s)=\arg\max_a Q^\omega(a,s).
$$

**为什么这样做一定不变差**（策略改进定理，一行）：设 $\omega'$ 是上式给出的新策略，则

$$
V^{\omega'}(s)=Q^\omega\big(\omega'(s),s\big)\ \ge\ Q^\omega\big(\omega(s),s\big)=V^\omega(s),
$$

第一步用的是「换成 $\omega'$ 之后按 $\omega$ 走」这一个定义，第二步是 $\omega'$ 的取法。对后续每一步归纳同样的一行，就得到 $V^{\omega'}\ge V^\omega$（逐状态）。

于是：

```text
        ┌──────────────┐
        │  策略评估     │  V^ω = r^ω + γP^ωV^ω
        │  （解方程）    │
        └──────┬───────┘
               │  每个状态：Q^ω(a,s) ?
               ▼
        ┌──────────────┐
        │  策略改进     │  ω_new(s) = argmax_a Q^ω(a,s)
        │  （贪心一步）  │
        └──────┬───────┘
               │  没有任何状态能改好？
               ▼
            停：ω 已是最优
```

**什么时候停**：如果每个状态都有 $Q^\omega(\omega(s),s)=V^\omega(s)$，那么 $\omega$ 满足 Bellman **最优**方程（下一节），它就是最优的。又因为确定策略只有 $|\mathcal A|^{|S|}$ 个、值严格上升时不会重复，循环最多 $|\mathcal A|^{|S|}$ 轮——**有限，但可能很慢**。这正是下一节要绕开的。

## 5. Bellman 最优方程：把求和换成 max

最优值函数定义为「在所有策略里取最大」：

$$
V^*(s)=\max_\pi V^\pi(s).
$$

两个值函数互相定义的方式不变，只是「按策略平均」换成了「取最好的那个动作」：

$$
V^*(s)=\max_a Q^*(a,s),
\qquad
Q^*(a,s)=\bar r(a,s)+\gamma\sum_{s'}P(s'\mid s,a)\,V^*(s').
$$

代进去得到两支等价的写法：

$$
V^*(s)=\max_a\left[\bar r(a,s)+\gamma\sum_{s'}P(s'\mid s,a)\,V^*(s')\right],
$$

$$
Q^*(a,s)=\bar r(a,s)+\gamma\sum_{s'}P(s'\mid s,a)\max_{a'}Q^*(a',s').
$$

**和期望方程的唯一区别就是这个 $\max$。** 但它改了一切：

- 期望方程是**线性**方程组，能写成 $(I-\gamma P)V=r$，一次求逆解完；
- 最优方程里 $\max_a$ 是**非线性**的，没有「矩阵求逆」这一招。

所以第 7 页那个漂亮的闭式解，在最优控制里不存在。要么迭代（下一节），要么把 max 换成对策略的求和、去解一排线性方程组（策略迭代）。

> **手稿批注里有一句值得抄下来**：最短路径问题里，每个状态的即时奖励除了终点之外都是 0——「值全部来自将来」。这也解释了为什么最短路径的 $V^*$ 是负的距离：它在数「还要挨几步」。

## 6. 贪心化：知道 Q 的最优值就等于知道最优策略

假设 $Q^*$ 已经在手上。那策略不用学了，查表就行：

$$
\pi^*(s)=\arg\max_a Q^*(a,s),
\qquad
V^*(s)=V^{\pi^*}(s).
$$

这句话叫 **$Q^*$ 的贪心化给出最优策略**。注意它比「$V^*$ 好」更强：$V^*$ 只告诉你「这个状态值多少」，不告诉你**该走哪一步**；$Q^*$ 里带着动作，取 argmax 就完事。**这就是为什么强化学习里学 $Q$ 比学 $V$ 更常见。**

关于「有没有一个确定的最优策略」，讲义给了一句很容易跳过的话：

> For tabular MDPs, there is always a **deterministic** optimal policy (not necessarily unique).

两个要点：

- **存在**：$\max_a$ 一定取得到（有限个动作），把每个状态的最优动作取出来拼成一张表即可；这是「期望的 max ≥ max 的期望」那个方向，随机化不会有额外收益（不像 bandit 里 TS 需要随机化——那里随机化是为了**探索**，不是为了**更好的值**）。
- **不必唯一**：两个动作恰好一样好时，argmax 取哪个都行。所以「最优策略」是一族，不是一个。

## 7. 值迭代：不评估策略，直接迭代最优方程

最优方程里没有策略，只有 $V^*$。那就把它当成一个**不动点方程**、反复往右端代：

$$
\begin{aligned}
Q_{k+1}(a,s)&=\bar r(a,s)+\gamma\sum_{s'}P(s'\mid s,a)\,V_k(s'),\\
V_{k+1}(s)&=\max_a Q_{k+1}(a,s).
\end{aligned}
$$

初始化 $V_1(s)=0$（对每个状态），然后一轮一轮扫。两步的顺序很重要：**先按当前表算出每个动作的价值 $Q_{k+1}$，再在每个状态里取最大当成新表**。这和第 4 节的策略迭代长得像，区别是：策略迭代要**把 $V^\omega$ 解到收敛**再改策略；值迭代每扫一遍就改一次策略，不等评估完。

讲义给的性质是（有限 MDP、$0\le\gamma<1$）：

$$
V_k\uparrow V^*,
\qquad
Q_k\uparrow Q^*.
$$

**为什么单调上升**：从 $V_1=0\le V^*$ 出发，$V_2=\mathcal TV_1\le\mathcal TV^*=V^*$（$\mathcal T$ 是 Bellman 最优算子，单调），归纳即可。

### 7.1 收敛的根据：Bellman 算子是压缩映射

把上面两步合成一个算子

$$
(\mathcal TV)(s)=\max_a\left[\bar r(a,s)+\gamma\sum_{s'}P(s'\mid s,a)V(s')\right].
$$

对任意两张表 $V,V'$，

$$
\|\mathcal TV-\mathcal TV'\|_\infty
\le\gamma\,\|V-V'\|_\infty .
$$

（证：$\max$ 是 1-Lipschitz，$\sum_{s'}P=1$。）于是

$$
\|V_k-V^*\|_\infty\le\gamma^{\,k-1}\|V_1-V^*\|_\infty,
$$

**误差按 $\gamma^k$ 几何地掉**，而且不动点唯一（Banach 不动点定理）。这就是「$0\le\gamma<1$」这个条件真正的用途——它不只是让无穷和有界，它是**压缩因子**。

$\gamma=1$ 时压缩性没了：如果图里有环、每步奖励为正，值可以无限大，迭代不收敛。但**有环且每步奖励为负**时（比如下一节的最短路径），值仍然有界、迭代仍然收敛——这是「没有正环」这一特殊结构带来的，不是 $0\le\gamma<1$ 保证的。

### 7.2 什么时候可以停

实务里不看 $V^*$，只看表变了多少。一个常用判据：若相邻两轮的差 $\|V_{k+1}-V_k\|_\infty<\epsilon$，则

$$
\|V_k-V^*\|_\infty\le\frac{\gamma}{1-\gamma}\,\epsilon,
$$

所以想要误差小于 $\delta$，就让 $\epsilon\lesssim\delta(1-\gamma)/\gamma$。$\gamma\to1$ 时分母变得很小——**折扣越接近 1，扫的轮数越多**，这也解释了为什么 $\gamma=0.99$ 的表格任务动辄几千轮。

![值迭代的误差按 γ^k 几何衰减；Q-learning 则是带噪声的同一件事](/images/bandit-figures/vi-convergence.png)

*看图要点*：左图是一个「每步 $+1$、又转回自己」的状态——$V^*=\frac{1}{1-\gamma}$，误差正好是 $\gamma^{k-1}V^*$，所以在对数坐标下是三条**直线**，斜率就是 $\log\gamma$：**收敛速度只由折扣决定，和奖励大小无关**。$\gamma=0.99$ 时扫 60 轮还剩一半误差；$\gamma=0.5$ 时 12 轮就掉到 $10^{-3}$。右图在第 11 节才用得上，先记一笔：$\varepsilon$ 越大，绕的路越多。

## 8. 一个能手算的例子：4×4 最短路径

讲义第 13 页借了 David Silver 课程里的那张图：4×4 方格，**左上角是终点**，每走一步拿 $-1$，走到终点为止。折扣取 $\gamma=1$（下面会说明为什么这里可以）。

把「一步 $-1$」和「终点吸收」写成值迭代，就是

$$
V_{k+1}(s)=\max_{a}\Big(-1+V_k\big(\text{走 }a\text{ 之后的状态}\big)\Big),
\qquad
V_k(\text{终点})=0 .
$$

初始 $V_1=0$。第 2 轮：每个格子都能看到「邻居里有 0」，于是 $-1+0=-1$，全表变 $-1$（终点仍是 0）。第 3 轮：**离终点两步**的格子看到邻居是 $-1$，变成 $-2$；离终点一步的格子看到终点还是 0，仍旧 $-1$。

![4×4 最短路径：值迭代逐轮扫表（复现讲义第 13 页）](/images/bandit-figures/value-sweeps.png)

*看图要点*：从上到下、从左到右是 $V_1\to V_7$。**每一轮只向终点推进一格**——等值线是以终点为中心的菱形，$V_k$ 的数值就等于「到终点至少几步」取负。$V_7$ 之后再扫一遍就完全不变了：此时每个格子的 Bellman 残差为零，它已经是不动点。

手算一个格子检查：右下角 $(4,4)$ 离终点 $|3|+|3|=6$ 步，所以 $V^*=-6$；$V_7$ 上写的是 $-6$ ✓。再看 $(1,2)$——紧贴终点，值 $-1$；它的选择里「向上」只会撞墙留在原地、下一轮还是自己，所以最优动作是向右或向下（值 $-2$ 的方向）。这正是讲义第 2、3 张图上画的箭头。

> **为什么这里可以用 $\gamma=1$**：讲义前面要求 $0\le\gamma<1$，而这一页用 $1$。原因是这个图**没有正环**：任何兜圈子的路线都不如直着走，每步 $-1$ 保证了「多绕远必然更差」，所以值是有限的、迭代是收敛的。把奖励换成 $+1$ 就会立刻发散——同一个网格、同样的迭代，值会一路涨上去。**折扣不是唯一能救场的假设，「没有正环」也可以。**

## 9. 已知模型 / 未知模型

前八节都有一个隐含前提：**$P(s'\mid s,a)$ 和 $\bar r(a,s)$ 是已知的**。讲义第 14 页把两种情形并排放：

| | 已知模型：值迭代 | 未知模型：Q-learning |
|---|---|---|
| 目标值 | $\bar r(a,s)+\gamma\displaystyle\sum_{s'}P(s'\mid s,a)\max_{a'}Q(a',s')$ | $r+\gamma\max_{a'}Q(a',s')$ |
| 需要什么 | 转移概率表（对 $s'$ 求和） | **一次**观测到的转移 $(s,a,r,s')$ |
| 误差来源 | 没有（只是没算完） | 采样噪声 + 没算完 |
| 每一次更新 | 扫全表 | 只动一个格 $(s,a)$ |

**差别只有一处：$\sum_{s'}P(\cdot)$ 换成了「这一次真的落到哪里」。** 期望值 → 一次采样。

这不是随手换的：它是**随机近似**（Robbins–Monro）。如果每次都用真实期望更新，迭代表收敛到 $V^*$；如果每次用一个带噪声的样本代替期望、并且把步长 $\alpha_t$ 取得足够小（$\sum\alpha_t=\infty$、$\sum\alpha_t^2<\infty$），同一个迭代仍然收敛到同一个点。噪声被平均掉了。

代价也很清楚：

- **每个 $(s,a)$ 要被访问足够多次**，否则那个格子的噪声平均不掉 → 需要探索（第 11 节）；
- **步长要选对**：太大不收敛，太小又慢 → 第 10 节。

在 bandit 那一侧，这两条代价就是「explore then exploit」与「learning rate」；换到 MDP 里，它们变成了「$\varepsilon$-贪心」与「$\alpha$」，但**结构完全一样**。这是这一篇和前三篇接得最紧的地方。

## 10. Q-learning：一次采样加自助

讲义第 15 页把第 9 节那张表的右列写成了迭代式。给定观测到的 $(s(t),a,r,s(t+1))$：

$$
Q(a,s(t))\ \leftarrow\ (1-\alpha)\,Q(a,s(t))\ +\ \alpha\Big(r+\gamma\max_{a'}Q(a',s(t+1))\Big).
$$

把右边整理一下，它更好读：

$$
Q\leftarrow Q+\alpha\underbrace{\Big(\underbrace{r+\gamma\max_{a'}Q(a',s')}_{\text{目标，叫做 TD target}}-\ Q\Big)}_{\text{预测误差（TD error）}} .
$$

**「朝目标走一步，步长是 $\alpha$。」** 三种读法：

1. **加权平均**：$(1-\alpha)\cdot$旧值 $+\ \alpha\cdot$目标——新值落在两者之间，$\alpha=1$ 时完全替换，$\alpha\to0$ 时几乎不动。
2. **随机近似**：上面的 Robbins–Monro，$\alpha$ 就是步长序列。
3. **TD(0)**：去掉 $\max$、把目标里的 $Q(a',s')$ 换成「行为策略真正会选的那个动作」，就是策略评估的 TD 学习——**Q-learning = TD + max**。

三条前提，逐条看：

- **不需要 $P$、不需要 $\bar r$**：目标里只有 $r$（观测到的）和 $Q$（自己的估计）。这就是「无模型」（model-free）。
- **不需要等整条轨迹结束**：只要有一步 $(s,a,r,s')$ 就能更新。这是它比蒙特卡洛强的地方（上一讲第 11 节）。
- **$\alpha$ 决定「新信息占多少」**。常数 $\alpha$ 在有噪声的环境里会在最优点附近抖；要让它在理论上收敛，需要 $\alpha_t\to0$ 但 $\sum_t\alpha_t=\infty$（典型取 $\alpha_t=1/t$，等价于样本均值）。

> **一个隐藏的坑：$\max$ 会偏大。** 目标里取的是 $\max_{a'}$，而 $Q$ 的估计本身有噪声——「最大的那个估计」系统性地偏向过估计（maximization bias），误差会一步步传下去。修法是 Double Q-learning：用两张表，一张挑动作、一张估价值。这里只点一句，知道这个偏差不是采样噪声、而是 $\max$ 带来的就够了。

讲义末尾提到 deep Q-learning：把表 $Q(a,s)$ 换成一个神经网络 $Q_\theta(a,s)$，因为状态是图像之类的东西时根本没有表可查。**算法骨架不变，只换了「函数怎么写」。**

## 11. 探索：ε-贪心

到这儿还有一个洞：**$Q$ 从哪来？** 如果从第一轮起就按 $\arg\max_a Q$ 选动作，那么你只能看到「**当前估计认为最好**」的那一个动作的后果。具体会发生什么，取决于初始化的**乐观程度**：

- 初始 $Q$ 全是 0、而真实奖励为负时，$0$ 是**乐观**的——「没试过的动作」看起来比试过的更好，于是贪心会自己把每个动作挨个试过去。这叫**乐观初始化**，和第 3 篇 UCB 的「乐观原理」是同一招。
- 反过来，如果 $Q$ 被初始化成悲观值，或者奖励为正、使先试的那个动作立刻变得突出，贪心就会**锁死在一条路上**：其余动作的 $Q$ 一直停在初始值，永远排不到第一，也就永远不被更新。

**指望「初始化恰好乐观」不是个好设计**——它太脆弱：换个奖励尺度或初始化规则，探索就消失了。标准做法是把探索**显式**写进策略里：

- **利用**：$a^*=\arg\max_a Q(a,s)$，按当前估计做最划算的事；
- **探索**：随机选，为了看到没见过的后果；
- **$\varepsilon$-贪心**：以 $1-\varepsilon$ 的概率取 $a^*$，以 $\varepsilon$ 的概率在全部动作里均匀随机。$\varepsilon$ 通常随时间下降——开始多试，后来多利用。

为什么这招够用：$\varepsilon>0$ 时**每个 $(s,a)$ 被访问无穷多次**（只要 MDP 连通、策略不循环死锁），于是每个格子的样本都无穷多，Robbins–Monro 的收敛条件就满足了。代价是：**最终执行的不是贪心策略**，而是「$\varepsilon$ 那么差的」策略。图上量得出来：

![探索的账单：用真实 Q* 执行 ε-贪心，ε 越大绕的路越多](/images/bandit-figures/vi-convergence.png)

*看图要点*：横轴是 $\varepsilon$，纵轴是从右下角走到终点所需的平均步数。$\varepsilon=0$ 时 6 步（最优）；$\varepsilon=0.6$ 时 13 步多——**多出来的那一半路程就是探索的账单**，近似线性增长，对应第 2 篇 regret 里那个「$O(\varepsilon)$ 的遗憾」。所以实际做法是让 $\varepsilon_t\to0$（比如 $\varepsilon_t=1/t$），把这张账单慢慢还掉。

> **和第 2–4 篇的对照**：UCB 是「乐观地估上界」，TS 是「从后验里抽样」，$\varepsilon$-贪心是「按固定比例瞎试」。三者都是探索，$\varepsilon$-贪心最省事也最不求上进——它不问「哪个动作最值得试」，只按骰子分配预算。这正好解释了第 16 节的第 5 个坑。

## 12. 把算法写全

```text
1. 初始化 Q(a,s) ← 任意值（常取 0）
2. 重复 T 轮：
   a. 在状态 s 用 ε-贪心选动作 a
   b. 观测到 r 与下一个状态 s'
   c. Q(a,s) ← (1−α)Q(a,s) + α[ r + γ max_a' Q(a',s') ]
   d. s ← s'（到达终点则重置到起点）
3. 输出 π(s) = argmax_a Q(a,s)
```

讲义最后一句是这一篇的题眼：

> Q-learning always learns an optimal policy, **regardless of how $a$ is chosen** (you don't need to use $\varepsilon$-greedy)! Thus, it is an **off-policy** method.

拆开看：

- **更新目标与行为策略无关**。目标里是 $\max_{a'}Q(a',s')$，即「假设从 $s'$ 起按最优走」——它说的不是「我实际会怎么走」。所以你可以用 $\varepsilon$-贪心去采样（探索），学的却始终是贪心策略（利用）。**采样的策略与学习的策略解耦**，这就是 off-policy。
- 对照组是 **on-policy** 的 SARSA：目标用 $r+\gamma Q(a',s')$、其中 $a'$ 是行为策略**真正**要走的下一个动作。它学的是「我正在执行的那个 $\varepsilon$-贪心策略」的值，因此在悬崖边上会学到「离远一点」——更安全，但学不到最优。
- **off-policy 的代价**：只有被访问到的 $(s,a)$ 才会更新，所以「不管怎么选都能学到」的前提仍然是**每个 $(s,a)$ 被访问足够多次**。$\varepsilon$-贪心在这里的作用不是让算法收敛（收敛性由随机近似保证），而是**让数据覆盖全表**。

## 13. 和前面五篇的接口

1. **bandit 是单状态的 MDP**。$S=\{s_0\}$ 时 $Q(a)$ 没有 $s'$ 这一维，Q-learning 退化成
   $$Q(a)\leftarrow Q(a)+\alpha\big(r-Q(a)\big),$$
   正是「指数加权平均」。第 2 篇的 $1/t$ 步长版本就是样本均值 $\hat\mu_i$。
2. **「怎么选动作」这个问题，前三篇已经答过三次**：$\varepsilon$-贪心（本篇）、UCB（乐观）、TS（后验抽样）。在 MDP 里同样是这三条路——只是「探索」的对象从「一条臂」变成了「(状态, 动作) 对」。
3. **regret 与收敛速率是同一件事的两面**。bandit 里问「学的过程中亏了多少」（regret），RL 表格里问「多久学到 $Q^*$」（收敛速率）。把 Q-learning 的累计 TD 误差加起来，就是它的 regret——第 3 篇那个 $O(\log n)$ 与这里的 $\gamma^k$ 是同一个「指数」的两个化身。
4. **上一讲的 Bellman 期望方程**就是本篇第 1–2 节的起点；**上一讲第 10–11 节那个「带 max 就是最优方程」**就是本篇第 5–7 节的起点。上一讲只写了方程，这一篇写了怎么解。

## 14. 公式速查

| 式子 | 含义 | 用在哪 |
|---|---|---|
| $V^\omega=r^\omega+\gamma P^\omega V^\omega$ | 策略评估的 Bellman 方程 | 第 1–2 节 |
| $V^\omega=(I-\gamma P^\omega)^{-1}r^\omega$ | 闭式解，$O(n^3)$ | 第 2 节 |
| $Q^\omega(a,s)=\bar r+\gamma\sum_{s'}P\,V^\omega(s')$ | 第一步钉死 | 第 4 节 |
| $\omega_{\text{new}}(s)=\arg\max_aQ^\omega(a,s)$ | 策略改进 | 第 4 节 |
| $V^*=\max_aQ^*$，$Q^*=\bar r+\gamma\sum P V^*$ | Bellman 最优方程 | 第 5 节 |
| $V_{k+1}(s)=\max_a\big[\bar r+\gamma\sum P V_k(s')\big]$ | 值迭代 | 第 7 节 |
| $\|\mathcal TV-\mathcal TV'\|_\infty\le\gamma\|V-V'\|_\infty$ | 压缩，收敛速率 $\gamma^k$ | 第 7 节 |
| $Q\leftarrow Q+\alpha\big(r+\gamma\max_{a'}Q(a',s')-Q\big)$ | Q-learning | 第 10 节 |
| $\|V_k-V^*\|_\infty\le\frac{\gamma}{1-\gamma}\epsilon$ | 停止判据 | 第 7.2 节 |

## 15. 术语对照

| 中文 | 英文 | 一句话 |
|---|---|---|
| 策略评估 | policy evaluation | 给定 $\pi$ 算 $V^\pi$ |
| 策略迭代 | policy iteration | 评估–改进交替，直到不动 |
| 值迭代 | value iteration | 直接迭代最优方程 |
| Bellman 算子 | Bellman operator $\mathcal T$ | 值迭代就是这个算子的反复作用 |
| 压缩映射 | contraction | $\gamma<1$ 保证不动点唯一 |
| 自助 | bootstrapping | 用**自己的估计**当目标的一部分 |
| 无模型 | model-free | 不学 $P,\bar r$，只学值/策略 |
| 时序差分 | temporal difference | 走一步就更新，$r+\gamma V(s')-V(s)$ |
| 学习率 | learning rate $\alpha$ | 新信息占多大比例 |
| on / off-policy | — | 目标里的动作是否来自**行为策略** |
| 贪心化 | greedification | $\pi^*=\arg\max Q^*$ |
| 过估计 | maximization bias | $\max$ 把噪声也放大了 |

## 16. 六个容易踩的坑

1. **把 $V$ 和 $Q$ 混用**。$V^\pi(s)$ 已经是「按 $\pi$ 平均」后的数，从它看不出该走哪一步；要改策略必须用 $Q$。上一讲第 9 节和本篇第 4 节都在说这件事。
2. **以为策略迭代和值迭代是两个算法**。它们迭代的是同一条方程，区别只在「评估做多彻底」：策略迭代评估到收敛再改，值迭代扫一遍就改。
3. **以为 $\max$ 不改变问题性质**。期望方程是线性的、能求逆；最优方程带 $\max$、是非线性的。这是「为什么要有值迭代」的全部理由。
4. **$\gamma=1$ 随手就写**。只有「没有正环」时才能用（最短路径可以，每步 $+1$ 的迷宫不行）。压缩因子一旦等于 1，收敛性就没有了。
5. **指望贪心的「乐观初始化」替你做探索**。初始 $Q$ 全 0 时贪心会探索，靠的是一条很窄的条件：奖励为负、于是「没试过的」比「试过的」好看。换成正值奖励或悲观初始化就立刻锁死。探索要显式写进策略（$\varepsilon$-贪心、乐观初始化），不能指望初始化碰巧对。
6. **以为 Q-learning 收敛就不需要探索**。数学上「不管怎么选都收敛到最优」，前提是**每个 $(s,a)$ 被访问无穷多次**——那仍然要靠 $\varepsilon$-贪心去覆盖，不能靠贪心碰运气。

## 17. 一页纸记忆版

```text
一句话：把「无限和 = 一步 + 剩下」这个方程解成表，再把表变成策略。

评估：V^ω = r^ω + γP^ωV^ω        ← 线性，可求逆 O(n³)
改进：ω_new(s) = argmax_a Q^ω(a,s)  ← Q 比 V 多一个动作维度
最优：V* = max_a Q*                ← 换成 max，线性变非线性
迭代：V_{k+1} = max_a [ r̄ + γΣ P V_k ]  ← 压缩，误差 γ^k
无模型：Σ_{s'} P(·) → 一次采样 (s,a,r,s')
         Q ← Q + α[ r + γ max_a' Q(a',s') − Q ]
探索：ε-贪心，保证每个 (s,a) 被访问无穷多次
性质：off-policy —— 采样用 ε-贪心，学的永远是贪心策略
```

## 18. 手稿原页

**原页 1 · 标题**

![Lecture 7 第 1 页：Reinforcement Learning Ct'd](/images/from-bellman-to-q-learning/p01.jpg)

**原页 2 · 状态空间**

![Lecture 7 第 2 页：状态 s(t) 与环境；批注：奖励依赖当前状态](/images/from-bellman-to-q-learning/p02.jpg)

**原页 3 · 动作、奖励与转移**

![Lecture 7 第 3 页：动作 a(t)、奖励 r(a,s)、转移 s(t+1)~σ(a,s)](/images/from-bellman-to-q-learning/p03.jpg)

**原页 4 · 分隔页**

![Lecture 7 第 4 页：MDP and Bellman Equation](/images/from-bellman-to-q-learning/p04.jpg)

**原页 5 · 策略评估**

![Lecture 7 第 5 页：P^ω(s'|s)、r^ω(s)，合起来是 MRP](/images/from-bellman-to-q-learning/p05.jpg)

**原页 6 · 固定策略下的 Bellman 方程**

![Lecture 7 第 6 页：V^π(s)=r^π(s)+γΣ P^π V^π 与向量形式 V=r+γPV](/images/from-bellman-to-q-learning/p06.jpg)

**原页 7 · 矩阵求逆与三条迭代路线**

![Lecture 7 第 7 页：(I−γP)V=r、V=(I−γP)⁻¹r、O(n³)、DP/MC/TD](/images/from-bellman-to-q-learning/p07.jpg)

**原页 8 · MDP 的 Bellman 期望方程**

![Lecture 7 第 8 页：V^π=Σπ(a|s)Q^π 与 Q^π=E r+γΣ P V^π；批注解释 Q 的含义](/images/from-bellman-to-q-learning/p08.jpg)

**原页 9 · 用状态值改进策略**

![Lecture 7 第 9 页：Q^ω(a,s)、策略改进与策略迭代](/images/from-bellman-to-q-learning/p09.jpg)

**原页 10 · Bellman 最优方程**

![Lecture 7 第 10 页：V*=max_a Q*、Q*=E r+γΣ P V*，以及合成式](/images/from-bellman-to-q-learning/p10.jpg)

**原页 11 · 贪心化得到最优策略**

![Lecture 7 第 11 页：π*(s)=argmax_a Q*(a,s)；表格型 MDP 有确定最优策略](/images/from-bellman-to-q-learning/p11.jpg)

**原页 12 · 值迭代**

![Lecture 7 第 12 页：Q_{k+1}=r̄+γΣ P V_k，V_{k+1}=max_a Q_{k+1}；V_k↑V*](/images/from-bellman-to-q-learning/p12.jpg)

**原页 13 · 4×4 最短路径例子**

![Lecture 7 第 13 页：V_1 到 V_7 的逐轮扫表；批注：V_{k+1}(s)=max_a(r+V_k(s'))](/images/from-bellman-to-q-learning/p13.jpg)

**原页 14 · 已知模型 vs 未知模型**

![Lecture 7 第 14 页：值迭代的期望目标与 Q-learning 的样本目标](/images/from-bellman-to-q-learning/p14.jpg)

**原页 15 · Q-learning**

![Lecture 7 第 15 页：Q←(1−α)Q+α(r+γmax_a Q(a,s(t+1)))](/images/from-bellman-to-q-learning/p15.jpg)

**原页 16 · 探索还是利用**

![Lecture 7 第 16 页：利用、探索与 ε-贪心；ε 随时间下降](/images/from-bellman-to-q-learning/p16.jpg)

**原页 17 · Q-learning 算法与 off-policy**

![Lecture 7 第 17 页：算法全貌；Q-learning 是 off-policy](/images/from-bellman-to-q-learning/p17.jpg)
