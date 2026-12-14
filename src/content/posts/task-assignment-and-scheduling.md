---
title: "任务分配与调度：JSQ、LWL、SITA 与 SRPT"
description: "接 Lecture 8：把「一个队列」扩成 k 台服务器的农场，先问作业该派给谁（Random / RR / JSQ / LWL / SITA），再问队列内部按什么顺序服务（FCFS / LCFS / SJF / PS / PSJF / SRPT）。两条线汇到同一句话——知道作业大小有用，能抢占更有用。"
date: 2026-12-14
tags: ["排队论", "调度策略", "性能分析", "学习笔记"]
featured: false
lang: "zh-CN"
---

> **材料**：17 页手写笔记，*Lecture 9: Task Assignment Policies for Server Farms*。原页 1–17 的扫描在文末。
> **和上一篇的关系**：Lecture 8 的 M/G/k 是「一个中央队列 + k 台服务器」，谁空谁取——这在实际集群里基本不存在。这一讲把队列拆开：**每台服务器有自己的队列，作业一到就必须被派走**，于是多出一个角色（dispatcher），也多出一个问题（派给谁）。前面所有公式都还在，只是现在要先决定作业排哪条队。
> **符号沿用上一篇**：$\lambda$ 到达率、$S$ 作业大小、$\mathbb{E}[S]=1/\mu$、$\rho=\lambda\mathbb{E}[S]$ 负荷、$C_s^2=\operatorname{Var}(S)/\mathbb{E}[S]^2$、$T$ 响应时间、$T_{\mathrm Q}$ 排队时间。这一讲讲义新引入两个：$\rho_x=\lambda\,\mathbb{E}[S\cdot\mathbf 1_{\{S\le x\}}]$（**只数小于等于 $x$ 的那些作业**的负荷）、以及 slowdown（响应时间除以作业大小）。
> **一句话预告**：这一讲有两个独立的问题——**派给谁**（task assignment）和**先做谁**（scheduling）。前半个讲义的答案是「至少要知道作业多大，最好能看见剩余工作量」；后半个讲义的答案是「能不能抢占，比知不知道大小还重要」。

---

## 0. 十七页在做什么：两个问题，一串排序

```text
第 1–2 页    农场的现实形状：k 条独立队列 + dispatcher
   ↓         四个不用大小的策略：Random / RR / JSQ / M/G/k（基准）
第 3 页      排序 M/G/k > JSQ > RR > Random；各自的动机
   ↓
第 3–4 页    要看大小的：LWL（剩余工作量最少）；LWL = M/G/k 的论证
   ↓
第 4–6 页    SITA（按大小分段）；优缺点；与 LWL 的比较「不确定」
   ↓
第 6–7 页    换题目：队列内部按什么顺序服务
   ↓
第 8–9 页    三个基础定义：work-conserving、slowdown、公平
   ↓
第 9–10 页   不看大小、不抢占：FCFS = LCFS = Random（同均值，方差不同）
   ↓
第 11 页     看大小、不抢占：SJF；为什么它仍然救不了高变异
   ↓
第 12–14 页  抢占了但还不看大小：PS、PLCFS；公平性
   ↓
第 15–16 页  抢占 + 看大小：PSJF、SRPT；SRPT 最好
   ↓
第 17 页     比较图；主结论
```

| 原页 | 主题 |
|---|---|
| 1 | M/G/k 的中央队列 vs 农场里的分队列；dispatcher / 负载均衡器 / 路由器 |
| 2 | 假设（k 台同样的 FCFS 服务器、作业 iid、到达过程任意、这些策略**不需要**知道大小）；三个策略 |
| 3 | 排序 $M/G/k>JSQ>RR>\text{Random}$；各自的问题；LWL 的定义 |
| 4 | LWL 与 JSQ 的差别在于「队列长度 ≠ 剩余工作量」；LWL = M/G/k 的 claim；SITA 登场 |
| 5 | SITA 的三段分桶；直觉是「别让小作业排在大作业后面」；截止点难调到最优 |
| 6 | SITA 的好处（隔离、降低每台的方差）与代价（利用率）；汇总排序；PS 登场（HTTP 例子） |
| 7 | 换成 M/G/1 的调度问题；问「什么顺序能让 $\mathbb{E}[T]$ 最小」 |
| 8 | work-conserving 的定义；slowdown 的定义与直观 |
| 9 | 公平的定义（要 ≤ PS 的 slowdown）；三个不看大小、不抢占的顺序 |
| 10 | 定理：所有不看大小的非抢占顺序，系统内作业数的分布相同 → 均值相同 |
| 11 | SJF 的公式；SJF vs FCFS；$C_s^2>1$ 时 SJF 更好；但 $\mathbb{E}[S^2]$ 这一项还在 |
| 12 | 抢占的定义；PS；非抢占版的 $\mathbb{E}[T(x)]$ 长什么样 |
| 13 | PS 的定理 $\mathbb{E}[T(x)]=x/(1-\rho)$；slowdown 对照表；两个问题都被缓解 |
| 14 | PLCFS；和 PS 性能相同、抢占次数少得多 |
| 15 | PSJF 的公式；只受「比它小的作业」的方差影响；SRPT 的定义 |
| 15–16 | 关键定理 $\mathbb{E}[T]^{\text{SRPT}}\le\mathbb{E}[T]^{\text{PSJF}}$；比较图 |
| 17 | 比较图的注解；主结论（knowing size helps, preemption helps more） |

## 1. 农场长什么样：理想是中央队列，现实是各排各的

上一篇的 $M/G/k$ 有一个中央队列：作业慢慢排，某台服务器空了就来取下一个。这个模型有个隐含前提——**作业可以先等着，不急着指定服务器**。

真实集群不是这样。每台服务器有自己的队列，作业一到就得立刻决定去哪台：

```text
                   ┌──→ [ □ □ ] 服务器 1
   到达 ──→ 派发器 ──┼──→ [ □ ]    服务器 2
   (dispatcher)    └──→ [ □ □ □ ] 服务器 3
   dispatcher / load balancer / router
```

讲义给的假设一共四条：

1. $k$ 台服务器**完全相同**，都用 FCFS；
2. 作业大小 $S$ 独立同分布，服从任意分布 $G$；
3. 到达过程任意（不要求泊松）；
4. 下面这些策略**都不需要**知道作业大小——这是刻意的：真实系统里 dispatcher 往往看不到作业要跑多久。

这就把问题钉死了：**信息很少（只有队列长度这类代理），但必须马上决策。**

## 2. 四个不看大小的策略

| 策略 | 怎么派 | 一句话动机 |
|---|---|---|
| **Random** | 均匀随机挑一台 | 最简单，不需要任何状态 |
| **RR**（轮转） | 第 $i$ 个到达派给服务器 $i \bmod k$ | 负载看起来是均匀的 |
| **JSQ**（join shortest queue） | 派给队列最短的那台 | 有空就上，别排着 |
| **$M/G/k$** | 中央队列，谁空谁取 | 理论最优的基准 |

讲义给的排序（第 3 页，意思是延迟从小到大）：

$$
\boxed{\ M/G/k \;>\; \mathrm{JSQ} \;>\; \mathrm{RR} \;>\; \mathrm{Random}\ }
$$

四条理由值得逐条记，因为它们是「用代理指标会付出什么代价」的样板：

- **Random 最差**：它把到达过程也随机化了。每个服务器看到的到达间隔，方差比原来的 $G$ 更大——**在同一台服务器上，变异性被放大了**。上一篇说过，变异性直接乘进排队时间。
- **RR 次差**：轮转看着公平，但它是**静态**的。如果作业大小和到达时刻有相关性（比如大批作业集中在一段时间内提交），某台服务器可能长期只收到大作业，队列永久性地比别家长。
- **JSQ 好**：它保证「只要有一台空闲，新作业立刻开始跑」，不会排在空机器前面。但「队列最短」不等于「最先做完」——**队列长度只是剩余工作量的代理**，而且是不太准的那种。
- **$M/G/k$ 最好**：中央队列让每台服务器都不会闲在那儿看着别人排队。

这里有个反复出现的量：$M/G/k$ 与 JSQ 的差距，**随 $G$ 的变异性增大而增大**。变异性越高，「排了几个人」越不能代表「还要等多久」。

## 3. 两个看大小的策略：LWL 与 SITA

一旦允许看作业大小，分配就能从「排了几个人」升级到「还剩多少活」。

### 3.1 LWL（Least Work Left）

每个作业派给**剩余工作量最少**的那台。剩余工作量 = 正在服务的那个作业的剩余时间 + 队列里所有作业的大小之和。

$$
\text{work left}(j)=\underbrace{\text{剩余服务时间}}_{\text{正在跑的那个}}+\sum_{i\in\text{queue}(j)} S_i .
$$

它显然比 JSQ 准：作业大小已知时，「还要多久才轮到我」是字面意义上的剩余工作量，而队列长度只是个计数。

**讲义给了一个很强的结论**（第 4 页，claim，可用仿真验证）：

> 给定同一个到达序列和同一组作业大小，**LWL 与 $M/G/k$ 会把每个作业派到同一台服务器**，因此两者的性能完全相同。

直觉：中央队列里「谁会拿到这个作业」的规则本来是「谁先空出来」；而 LWL 直接按剩余工作量挑 —— 在 FCFS 服务器上，剩余工作量最少的那台，正是会最先空出来的那台。两边做的是同一个决策，只是一个靠等、一个靠算。

所以分配策略的上限就是 $M/G/k$，而 LWL 摸到了它。

### 3.2 SITA（Size Interval Task Assignment）

也叫 splitting policy：把作业大小切成几段，**每段固定派给一台服务器**。

```text
小作业（< 5 分钟）      → 服务器 1
中作业（5–10 分钟）     → 服务器 2
大作业（> 10 分钟）     → 服务器 3
```

动机很直白：小作业不该排在大作业后面。但它解决的方式和 LWL 不同——LWL 是**动态地**看剩余工作量，SITA 是**静态地**把「大小」隔离到不同的机器上。

好处（第 5–6 页）：

- **每台服务器上的作业大小方差变小了**。在别的策略下，$G$ 的高变异性会出现在每一台服务器上；SITA 里每台只看到一段，方差被截小，于是延迟也小（这是上一篇 P-K 公式的直接推论）。
- **小作业的隔离性很好**：小作业那台机器上永远没有大作业挡路。

代价：

- **利用率变差**。空着的小作业服务器不能去帮忙碌的大作业服务器，负载在段与段之间没法流动。
- **截止点很难调好**。分段边界取多少是最优的（在最小化平均延迟的意义下）通常没有闭式答案，而且手动设的边界往往不是最优负载均衡点。

所以讲义对 SITA vs LWL 的结论是**不明确**：存在让 SITA 赢的分布，也存在让 LWL 赢的分布。这是这一讲少见的「没有标准答案」的地方。

### 3.3 分配策略的总排序

第 6 页那张红框，值得原样记住（前提：每台服务器内部都是 FCFS）：

$$
\mathrm{LWL}\;=\;M/G/k\;>\;\mathrm{JSQ}\;>\;\mathrm{RR}\;>\;\mathrm{Random},
\qquad
\mathrm{SITA}\;\substack{\text{不确定}\\\text{取决于 }G}
$$

一句话总结前半：**知道大小，就能把「排队人数」换成「剩余工作量」；换掉之后，分配策略的上限就摸到了。**

## 4. 换题目：队列内部按什么顺序服务

从第 6 页末尾开始，讲义换了问题。前面问「派给谁」，现在假设**已经**派到某台服务器上了，问：队列里这些作业，**按什么顺序做**？

先把讨论范围缩到一个服务器（也就是上一篇的 $M/G/1$）：

- 到达是泊松的，作业大小 $S$ 服从任意分布 $G$；
- 服务器一次只做一个（或者按 PS 的方式分时）；
- 要最小化的是平均响应时间 $\mathbb{E}[T]$。

然后定义三个概念，后面全用得上：

**work-conserving（工作保持）**：只要系统里有作业，服务器就绝不闲着。这一讲讨论的所有策略都满足——没有空闲策略能赢。

**slowdown（慢化比）**：

$$
\text{slowdown}=\frac{T}{S}=\frac{\text{响应时间}}{\text{作业大小}}.
$$

它衡量的是「这个作业被拖慢了几倍」。绝对值不公平，倍数才公平：一个 1 秒的作业等了 1 秒是 2 倍，一个 1 小时的作业等了 1 小时也是 2 倍，但后者显然更「等得起」。

**公平**：对所有 $x$，都有

$$
\mathbb{E}[\text{slowdown}(x)]\ \le\ \mathbb{E}[\text{slowdown}(x)]^{\text{PS}},
$$

也就是「不比 PS 差」。PS 在这里当公平的标尺——为什么是它，第 7 节会讲清楚。

## 5. 不看大小、不抢占：FCFS = LCFS = Random

三个很自然的顺序：先来先做（FCFS）、后来先做（LCFS）、随机挑一个（Random）。讲义第 10 页给了一个反直觉的定理：

> **定理**：所有**不看作业大小**的**非抢占**服务顺序，系统内作业数的分布**完全相同**。
> 于是 $\mathbb{E}[N]$ 相同，由 Little 定律 $\mathbb{E}[N]=\lambda\mathbb{E}[T]$，$\mathbb{E}[T]$ 与 $\mathbb{E}[T_{\mathrm Q}]$ 也全部相同。

$$
\mathbb{E}[T]^{\text{FCFS}}=\mathbb{E}[T]^{\text{LCFS}}=\mathbb{E}[T]^{\text{Random}},
\qquad
\mathbb{E}[T_{\mathrm Q}]^{\text{FCFS}}=\mathbb{E}[T_{\mathrm Q}]^{\text{LCFS}}=\mathbb{E}[T_{\mathrm Q}]^{\text{Random}}.
$$

证明的直觉（讲义原话的意思）：**系统里有多少作业，取决于到达序列和服务器已经完成了多少个作业**。如果选取规则完全无视作业大小，那么「一段时间内能做完几个」的分布，在三种顺序下是一样的——顺序只是把同一批作业换了个次序，不改变吞吐。

但均值相同不等于体验相同。方差不同，而且方向很固定：

$$
\operatorname{Var}(T)^{\text{LCFS}}\ \ge\ \operatorname{Var}(T)^{\text{Random}}\ \ge\ \operatorname{Var}(T)^{\text{FCFS}}.
$$

- FCFS 的方差最小：先来的先走，等待时间集中；
- LCFS 的方差最大：一直被新来的插队，偶尔很久才被服务；
- Random 居中。

**这也是「平均延迟一样，体感完全不同」的另一种来源**：不看大小的非抢占策略里，换顺序只改方差，不改均值。

## 6. 看大小、不抢占：SJF

最短优先（Shortest Job First）：排队时**优先做最短的那个**，但不能抢占——一旦一个大作业开始跑，它会跑完。

定义 $x$ 大小的作业看到的负荷，只算**不大于 $x$** 的那些作业：

$$
\rho_x=\lambda\,\mathbb{E}\big[S\cdot\mathbf 1_{\{S\le x\}}\big].
$$

SJF 的排队时间（讲义第 11 页）：

$$
\boxed{\ \mathbb{E}\big[T_{\mathrm Q}^{\text{SJF}}(x)\big]=\frac{\lambda}{2}\cdot\frac{\mathbb{E}[S^2]}{(1-\rho_x)^2}\ }
$$

对照 FCFS：

$$
\mathbb{E}\big[T_{\mathrm Q}^{\text{FCFS}}\big]=\frac{\lambda}{2}\cdot\frac{\mathbb{E}[S^2]}{1-\rho}
=\frac{\rho}{1-\rho}\cdot\frac{\mathbb{E}[S^2]}{2\mathbb{E}[S]}.
$$

两个式子分子都是 $\mathbb{E}[S^2]$——**这一项就是问题所在**。于是：

$$
C_s^2>1 \ \Longrightarrow\ \mathbb{E}\big[T_{\mathrm Q}^{\text{SJF}}\big]\ \le\ \mathbb{E}\big[T_{\mathrm Q}^{\text{FCFS}}\big].
$$

也就是说：只要变异比指数分布大（现实中几乎总是如此），SJF 就比 FCFS 好。但**它好不到能救命**，因为：

> 所有非抢占策略，包括 SJF，都有 $\mathbb{E}[S^2]$ 这一项。作业大小变异大的时候这一项巨大——于是平均延迟巨大，原因是**小作业排在大作业后面**。

根因在讲义最后一句：不能抢占。一个大作业一旦上了服务器，它就会挡住后面所有短作业，而且**每一个**大作业都会这样挡一次。

## 7. PS：把「不能抢占」整个绕过去

Processor Sharing：所有在系统里的作业**同时**被服务，各拿等分的时间片。

$$
\text{每个作业的速率}=1/\mathbb{E}[\text{系统内作业数}] .
$$

直觉上 PS 什么都不挑（不看大小、也不排队），按理该很差。但它的平均响应时间（讲义第 13 页的定理）：

$$
\boxed{\ \mathbb{E}\big[T(x)\big]^{\mathrm{PS}}=\frac{x}{1-\rho}\ }
\qquad\Longrightarrow\qquad
\mathbb{E}\big[\text{slowdown}(x)\big]^{\mathrm{PS}}=\frac{1}{1-\rho}.
$$

**slowdown 与 $x$ 无关**——这就是 PS 被称为「公平」的原因：每个作业都被拖慢同样的倍数，与它多大多小无关。

拿 FCFS 对照（同一个 $x$）：

$$
\mathbb{E}\big[\text{slowdown}(x)\big]^{\text{FCFS}}
=1+\frac{\lambda\,\mathbb{E}[S^2]}{2x\,(1-\rho)} .
$$

| | PS | FCFS = LCFS = Random |
|---|---|---|
| $\mathbb{E}[\text{slowdown}(x)]$ | $\dfrac{1}{1-\rho}=1+\dfrac{\rho}{1-\rho}$ | $1+\dfrac{\lambda\mathbb{E}[S^2]}{2x(1-\rho)}$ |
| 小作业（$x$ 小） | 同一个常数 | 分母里有 $x$，**越小越惨** |
| 高变异（$\mathbb{E}[S^2]$ 大） | 不受影响 | 整体被抬高 |
| 两个问题 | 都被缓解 | 两个都在 |

讲义点了两个「导致 slowdown 高」的来源，PS 把两个都按住了：

1. **小作业 slowdown 天生更大**——FCFS 里是 $1/x$ 量级；PS 里没有 $x$。
2. **作业大小方差大时，所有作业的 slowdown 都大**——FCFS 里经由 $\mathbb{E}[S^2]$；PS 的式子根本没有这一项。

代价是什么？PS 下**每个**作业都慢。它是一个「大家都吃亏，但亏得均匀」的策略——而 FCFS 是「大多数不亏，少数亏到爆，还有几个被亏穿」。所以选哪个要看两件事：$C_s^2$ 大不大（决定平均值上谁赢），以及你更在乎平均延迟还是尾延迟（决定要不要买这份公平）。

## 8. PLCFS：和 PS 一样好，但抢占少得多

Preemptive LCFS：新作业一到，立刻抢占正在跑的那个，自己上。被抢占的作业等新来的（以及它期间到达的所有作业）都走完才恢复。

它的性能（第 14 页定理）：

$$
\mathbb{E}[T_{\mathrm Q}]=\frac{\rho}{1-\rho}\mathbb{E}[S],\qquad
\mathbb{E}[\text{slowdown}(x)]=\frac{1}{1-\rho},
$$

**和 PS 完全一样**，所以 PLCFS 也是公平的。

那为什么还要区分？因为实现代价不同：

- PS 要真正做时间分片，**每个时间片都可能是抢占**，上下文切换极多；
- PLCFS 里，**每个作业最多被抢占两次**——它到达时一次（抢别人），它离开时一次（被别人抢回来）。

同样的性能，少得多的切换，所以工程上 PLCFS 往往更受欢迎。这条是这一讲里少见的「纯工程判断」，值得单独记。

## 9. 抢占 + 看大小：PSJF 与 SRPT

现在把两个武器合起来：知道大小，而且能抢占。

**PSJF（抢占式最短优先）**：任何时刻，服务器在做**最小的那个**作业。新来的更小，就把当前的踢下去。

$$
\boxed{\ \mathbb{E}\big[T(x)\big]^{\text{PSJF}}=\frac{x}{1-\rho_x}+\frac{\lambda}{2}\cdot\frac{\mathbb{E}\big[S^2\mathbf 1_{\{S\le x\}}\big]}{(1-\rho_x)^2}\ }
$$

对比非抢占 SJF 的 $\mathbb{E}[T_{\mathrm Q}(x)]=\dfrac{\lambda}{2}\dfrac{\mathbb{E}[S^2]}{(1-\rho_x)^2}$，差别全在分子：

- SJF 里是 $\mathbb{E}[S^2]$——**整个分布的**二阶矩，包括那些比 $x$ 大得多的作业；
- PSJF 里是 $\mathbb{E}[S^2\mathbf 1_{\{S\le x\}}]$——**只有比 $x$ 小的作业**贡献方差。

所以一个 $x$ 大小的作业，**不会被整个分布的变异性拖累**，只被「和它差不多大或更小的」作业影响。对小的 $x$，这一项远小于 $\mathbb{E}[S^2]$。

**SRPT（最短剩余时间优先）**：任何时刻做**剩余服务时间最短**的那个。新作业到达时，如果它的剩余时间比当前作业的剩余时间短，就抢占。

区别很小但很关键：PSJF 比较的是**总大小**，SRPT 比较的是**还剩多少**。一个已经跑了一半的大作业，在 SRPT 眼里可能比一个刚来的中等作业更值得继续。

关键定理（第 16 页，红框）：

$$
\boxed{\ \mathbb{E}[T]^{\text{SRPT}}\ \le\ \mathbb{E}[T]^{\text{PSJF}}\ }
$$

所以 SRPT 比 PSJF 还好——事实上它是这一讲给出的**所有策略里最好的**。

## 9.5 一张图看完整条阶梯

![任务分配与调度：slowdown 随作业大小的不公平，以及 PS / FCFS 的延迟随负荷](/images/task-assignment-and-scheduling/scheduling-tradeoffs.png)

左图是「公平」这件事最直接的画法：横轴是作业大小 $x$（对数），纵轴是 slowdown。FCFS 那条线在小作业一侧翘到天上去——$1 + \lambda\mathbb{E}[S^2]/(2x(1-\rho))$ 里 $x$ 在分母——而 PS 是一条水平线 $1/(1-\rho)$。这就是「公平」两个字的具体含义：**不是每个人等的绝对时间一样，而是每个人被拖慢的倍数一样**。

右图换回上一篇的语言：$\mathbb{E}[T]/\mathbb{E}[S]$ 随负荷 $\rho$ 的变化。PS 是 $1/(1-\rho)$，FCFS 是 $1+\rho(1+C_s^2)/(2(1-\rho))$。把两式并排一除就能看出谁赢：**只要 $C_s^2\ge 1$，PS 的平均响应时间在任何负荷下都更好**；反过来，作业大小很齐（$C_s^2<1$）时，FCFS 反而赢——图上那条绿色虚线。

所以 PS 的价格不在均值，而在**分布**：它把所有作业都拖成同一个 $1/(1-\rho)$ 倍。$\rho=0.8$ 时是 5 倍——一个大作业在 FCFS 下几乎不受影响（分母里的 $x$ 很大），在 PS 下照样慢 5 倍。**公平是有价格的，付钱的是大作业。**

讲义第 16–17 页还有一张更完整的阶梯图（$C_s^2=10$ 时按 $\rho$ 排的曲线族），从上到下是：**FCFS = LCFS = Random**（非抢占、不看大小）→ **PS = PLCFS**（抢占、不看大小）→ **SJF**（非抢占、看大小）→ **PSJF**（抢占、看大小）→ **SRPT**。那张图画的是「同一组策略在同一个 $C_s^2$ 下的相对位置」，主结论就写在图上方：

> **知道作业大小有帮助，能抢占帮助更大。**

这句话是整讲的收尾，也是它最有用的地方——它把「要不要花力气去预测作业大小」这件事，放到了一个可比较的位置上：如果你**能**抢占，那么抢占带来的收益比预测大小更大；如果你不能抢占，那么预测大小的收益也就到 $\mathbb{E}[S^2]$ 那一项为止。

## 10. 公式速查

| 式子 | 含义 |
|---|---|
| $\rho_x=\lambda\mathbb{E}[S\mathbf 1_{\{S\le x\}}]$ | 只看 $\le x$ 的作业的负荷 |
| $\text{slowdown}=T/S$ | 被拖慢的倍数 |
| $\mathbb{E}[T]^{\text{FCFS}}=\mathbb{E}[T]^{\text{LCFS}}=\mathbb{E}[T]^{\text{Random}}$ | 非抢占、不看大小 → 均值相同 |
| $\operatorname{Var}(T)^{\text{LCFS}}\ge\operatorname{Var}(T)^{\text{Random}}\ge\operatorname{Var}(T)^{\text{FCFS}}$ | 同上，方差不同 |
| $\mathbb{E}[T_{\mathrm Q}^{\text{FCFS}}]=\dfrac{\lambda}{2}\dfrac{\mathbb{E}[S^2]}{1-\rho}$ | FCFS 的排队时间 |
| $\mathbb{E}[T_{\mathrm Q}^{\text{SJF}}(x)]=\dfrac{\lambda}{2}\dfrac{\mathbb{E}[S^2]}{(1-\rho_x)^2}$ | 非抢占 SJF |
| $\mathbb{E}[T(x)]^{\mathrm{PS}}=\dfrac{x}{1-\rho}$ | PS（也适用于 PLCFS） |
| $\mathbb{E}[\text{slowdown}(x)]^{\mathrm{PS}}=\dfrac{1}{1-\rho}$ | PS 公平的依据 |
| $\mathbb{E}[\text{slowdown}(x)]^{\text{FCFS}}=1+\dfrac{\lambda\mathbb{E}[S^2]}{2x(1-\rho)}$ | FCFS 下小作业最惨 |
| $\mathbb{E}[T(x)]^{\text{PSJF}}=\dfrac{x}{1-\rho_x}+\dfrac{\lambda}{2}\dfrac{\mathbb{E}[S^2\mathbf 1_{\{S\le x\}}]}{(1-\rho_x)^2}$ | 抢占 + 看大小 |
| $\mathbb{E}[T]^{\text{SRPT}}\le\mathbb{E}[T]^{\text{PSJF}}$ | 最坏情况下也是 SRPT 更好 |

## 11. 术语对照

| 中文 | 英文 | 一句话 |
|---|---|---|
| 派发器 / 负载均衡器 | dispatcher / load balancer | 作业到了决定去哪台 |
| 中央队列 | central queue | $M/G/k$ 的假设，现实里少见 |
| 有序任务分配 | size interval task assignment | SITA，按大小分段 |
| 最少剩余工作量 | least work left | LWL，需要知道大小 |
| 最短队列优先 | join shortest queue | JSQ，只要队列长度 |
| 工作保持 | work-conserving | 有活就不闲着 |
| 慢化比 | slowdown | $T/S$，公平性的度量 |
| 最小剩余时间优先 | shortest remaining processing time | SRPT，最强的策略 |
| 处理器共享 | processor sharing | PS，等分时间片 |

## 12. 六个容易踩的坑

1. **把「队列最短」当成「最快轮到我」**。JSQ 只数人头，不算剩余工作量；变异性越高，这个代理越离谱——这正是 LWL 存在的理由。
2. **以为随机路由能分摊负载**。Random 把到达过程的方差也放大了，每台服务器看到的变异性比原来更高，于是更慢。均匀不等于更优。
3. **以为轮转是公平的**。RR 是静态的：一旦某台服务器开始积累大作业，它没有任何机制把后面的作业挪走。
4. **以为 SJF 能解决高变异**。它确实比 FCFS 好（$C_s^2>1$ 时），但 $\mathbb{E}[S^2]$ 那一项还在——根因是不能抢占，不是顺序不够聪明。
5. **以为 PS 处处更好**。它让所有作业按同一个倍数慢，所以**大作业比在 FCFS 下更吃亏**；而作业大小很齐（$C_s^2<1$）时，FCFS 的平均延迟反而更低。
6. **以为 SITA 一定输给 LWL**。讲义明确说结论不明确，取决于 $G$；SITA 的优势是隔离性（小作业那台永远不会被大作业堵住），这在尾延迟上会体现出来，而平均值看不见。

## 13. 一页纸记忆版

```text
两个问题：派给谁（assignment）+ 先做谁（scheduling）

不看大小：M/G/k > JSQ > RR > Random      （需要中央队列 / 队列长度）
看大小  ：LWL = M/G/k                     （剩余工作量最少）
          SITA 不确定，取决于 G           （按大小分段，隔离小作业）

work-conserving：有活就不闲；slowdown = T/S；公平 = 不比 PS 差

非抢占、不看大小：FCFS = LCFS = Random（同均值），方差 LCFS≥Random≥FCFS
非抢占、看大小  ：SJF  E[T_Q(x)] = λ/2 · E[S²] / (1-ρ_x)²      （E[S²] 还在）
抢占、不看大小  ：PS   E[T(x)] = x/(1-ρ)，slowdown = 1/(1-ρ)   （公平）
                  PLCFS 同性能，每作业最多 2 次抢占
抢占、看大小    ：PSJF E[T(x)] = x/(1-ρ_x) + λ/2 · E[S²1{S≤x}]/(1-ρ_x)²
                  SRPT ≤ PSJF ≤ …                     （最好）

主结论：知道大小有用，能抢占更有用。
```

## 14. 手写原页

**原页 1 · 从中央队列到分队列**

![Lecture 9 第 1 页：M/G/k 的中央队列 vs 农场里的分队列与 dispatcher](/images/task-assignment-and-scheduling/p01.jpg)

**原页 2 · 假设与三个不看大小的策略**

![Lecture 9 第 2 页：k 台同样的 FCFS 服务器、作业 iid、到达过程任意](/images/task-assignment-and-scheduling/p02.jpg)

**原页 3 · 排序与 LWL**

![Lecture 9 第 3 页：M/G/k > JSQ > RR > Random；各自的动机；LWL 的定义](/images/task-assignment-and-scheduling/p03.jpg)

**原页 4 · LWL 与 JSQ 的差别；LWL = M/G/k 的 claim**

![Lecture 9 第 4 页：队列长度不等于剩余工作量；LWL 与 M/G/k 派到同一台服务器](/images/task-assignment-and-scheduling/p04.jpg)

**原页 5 · SITA：按大小分段**

![Lecture 9 第 5 页：小/中/大三段；截止点很难调到最优](/images/task-assignment-and-scheduling/p05.jpg)

**原页 6 · SITA 对比 LWL；汇总排序；PS 登场**

![Lecture 9 第 6 页：LWL = M/G/k > JSQ > RR > Random；SITA 不确定](/images/task-assignment-and-scheduling/p06.jpg)

**原页 7 · 换成 M/G/1 的调度问题**

![Lecture 9 第 7 页：作业大小任意、到达泊松；问什么顺序让 E[T] 最小](/images/task-assignment-and-scheduling/p07.jpg)

**原页 8 · work-conserving 与 slowdown**

![Lecture 9 第 8 页：只要系统里有作业就不闲着；slowdown = T/S](/images/task-assignment-and-scheduling/p08.jpg)

**原页 9 · 公平的定义；三个非大小策略**

![Lecture 9 第 9 页：slowdown(x) 不比 PS 差；FCFS / LCFS / Random](/images/task-assignment-and-scheduling/p09.jpg)

**原页 10 · 定理：三者均值相同**

![Lecture 9 第 10 页：系统内作业数分布相同；用 Little 定律得 E[T] 相同](/images/task-assignment-and-scheduling/p10.jpg)

**原页 11 · SJF 的公式与局限**

![Lecture 9 第 11 页：SJF 的 E[T_Q(x)]；E[S²] 项；不能抢占才是根因](/images/task-assignment-and-scheduling/p11.jpg)

**原页 12 · 抢占与 PS**

![Lecture 9 第 12 页：抢占的定义；PS 的定义；非抢占版的 E[T(x)]](/images/task-assignment-and-scheduling/p12.jpg)

**原页 13 · PS 的定理与 slowdown 对照**

![Lecture 9 第 13 页：E[T(x)] = x/(1-ρ)；slowdown = 1/(1-ρ)；两个问题都被缓解](/images/task-assignment-and-scheduling/p13.jpg)

**原页 14 · PLCFS**

![Lecture 9 第 14 页：PLCFS 与 PS 同性能；每作业最多 2 次抢占](/images/task-assignment-and-scheduling/p14.jpg)

**原页 15 · PSJF 与 SRPT**

![Lecture 9 第 15 页：PSJF 的公式只含小于 x 的作业的二阶矩；SRPT 的定义](/images/task-assignment-and-scheduling/p15.jpg)

**原页 16 · SRPT ≤ PSJF；比较图与主结论**

![Lecture 9 第 16 页：关键定理；策略阶梯；knowing size helps, preemption helps more](/images/task-assignment-and-scheduling/p16.jpg)

**原页 17 · 比较图续**

![Lecture 9 第 17 页：E[T] 随负荷；SRPT 最好](/images/task-assignment-and-scheduling/p17.jpg)
