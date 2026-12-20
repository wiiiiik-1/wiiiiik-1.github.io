---
title: "机器学习与网络安全：威胁、隐私与六个前沿方向"
description: "Lecture 10a 的十六页幻灯片整理：网络安全在防什么（访问控制、网络、加密、漏洞、响应、培训），今天为什么更难（勒索软件、攻击面、云、自主系统、人才缺口），以及六个新兴方向——AI 与安全的双向关系、差分隐私与联邦学习、零信任、基础设施韧性、社会安全、量子计算。"
date: 2026-12-20
tags: ["网络安全", "机器学习", "隐私", "学习笔记"]
featured: false
lang: "zh-CN"
---

> **材料**：16 张幻灯片 + 手写批注，*Lecture 10a: Machine Learning in Cybersecurity*（CMU，Osman Yağan）。原页 1–16 的扫描在文末。
> **这一讲换了题目**：前面几篇讲的是「怎么在不确定里做决策」（bandit、RL）和「队列会长成什么样」（排队论、调度）。这一讲讲的是另一件事：**把 ML 放进安全里（AI for cybersecurity），也把安全放进 ML 里（cybersecurity for AI）**。整讲没有公式，是一张清单加六个方向。
> **和前面几篇的关系**：没有依赖，读不读前面都一样。唯一接得上的地方是第五节——差分隐私、隐私-效用权衡、联邦学习，是「统计学习 + 数据合规」的交界，也是这一讲里唯一能和前面课程内容对上号的一段。
> **符号**：这一讲没有公式。出现的缩写：MFA = 多因素认证，DP = 差分隐私，IoT = 物联网，IDS/IPS = 入侵检测/防御系统，ML/AI = 机器学习/人工智能。

---

## 0. 十六页在做什么：一张清单

```text
第 1–2 页    标题；目录：整讲的顺序（先现状，再六个方向，最后人才）
   ↓
第 3–4 页    什么是网络安全：一句话定义 + 六个组成部分（逐条解释）
   ↓
第 5 页      当前形势：为什么更难了（勒索软件、攻击面、云、自主与 AI、人才）
   ↓
第 6–7 页    六个新兴方向的总览；方向一的正向：AI for cybersecurity
   ↓
第 8 页      方向一的反向：cybersecurity for AI
   ↓
第 9–13 页   方向二到六：隐私、零信任、基础设施韧性、社会安全、量子
   ↓
第 14 页     人才缺口：美国 31.4 万、全球 350 万；六种岗位
   ↓
第 15–16 页  总结（把握手机会）；Q&A
```

| 原页 | 主题 |
|---|---|
| 1 | 标题页：Lecture 10a, Machine Learning in Cybersecurity；讲者 Osman Yağan（CMU） |
| 2 | 目录：The Future of Cybersecurity —— 引言 / 现状 / 新兴概念与技术 / AI 与安全 / 隐私 / 零信任 / 基础设施韧性 / 社会安全 / 量子 / 人才 |
| 3 | 什么是网络安全：保护计算机、数据、网络、数字资产；prevent / detect / respond；六个组成部分 |
| 4 | 六个组成部分逐条解释；批注：加密是「万一前两道防线失守」时的止损；漏洞管理「尤其在软件层面」；培训「比如怎么识别钓鱼」 |
| 5 | 当前形势：八个压力（从复杂演化到人才短缺）；批注：勒索软件的定义、对用户数据隐私的担心 |
| 6 | 六个新兴方向的总览（一句话版） |
| 7 | 1. AI for cybersecurity：能做什么，以及公平、可解释、对抗样本三个限制 |
| 8 | 1. Cybersecurity for AI：去中心化、抗数据注入、隐私保护；批注：联邦学习、恶意节点可以注入错误数据 |
| 9 | 2. 数据隐私：三类问题（泄露、过度采集、告知太复杂）；三项技术（差分隐私、隐私-效用权衡、联邦学习） |
| 10 | 3. 零信任：不信任任何设备/用户/应用，先验证；MFA、分段、加密；三条好处 |
| 11 | 4. 基础设施韧性：关键基础设施、互相依赖、跨学科的风险方法 |
| 12 | 5. 社会安全：错误信息、变异与演化、外溢成现实暴力、多种相关观点、极化 |
| 13 | 6. 量子计算：现有加密依赖「计算上不可行」；量子把暴力破解变可行；也给攻击者新机会 |
| 14 | 人才缺口：美国 314,000、全球 350 万；六种岗位 |
| 15 | 总结：方向多、机会多，每个人都能参与 |
| 16 | 致谢与 Q&A |

一句话概括：**网络安全是「防、检、应」三条线上的六件事；今天它变难，是因为攻击面、数据和自主系统都在扩张；六个新兴方向里，只有第一个同时来自 AI、又指向 AI。**

---

## 1. 什么是网络安全：一句话，六件事

第 3 页给的定义是：

> **Practice of protecting computers, data, networks, and digital assets from unauthorized access, theft, and damage.**
> （保护计算机、数据、网络和数字资产，使其不被未授权访问、窃取和破坏。）

紧接着一句更重要：**requires a multi-pronged approach to prevent, detect, and respond to threats**——要「防、检、应」三件事一起做。于是有了六个组成部分，第 4 页逐条解释：

| 组成部分 | 做什么 | 用到什么 |
|---|---|---|
| **访问控制** Access Controls | 把系统和数据的访问限给授权用户 | 强认证、授权、审计（authentication / authorization / accounting） |
| **网络安全** Network Security | 保护网络不被未授权访问和恶意软件侵入 | 防火墙、入侵检测与防御系统（IDS / IPS） |
| **数据加密** Data Encryption | 保护敏感数据：传输中加密、静止时加密 | 强加密算法 |
| **漏洞管理** Vulnerability Management | 找出软件和系统里的漏洞并打补丁，防止被利用 | 漏洞扫描、补丁 |
| **事件响应** Incident Response | 提前写好「出事了怎么办」的预案 | 识别与恢复流程 |
| **员工/用户培训** Education & Training | 教员工安全最佳实践与政策，并训练识别攻击 | 例如怎么识别钓鱼邮件 |

几处手写批注把这张表串起来：

- 在 **Data Encryption** 旁边写着「**limiting the damage in case access control or network security fail**」——加密不是第一道防线，是**前两道防线失守时的止损**。访问控制和网络边界挡不住的东西，靠「即使读到也看不懂」来兜底。
- 在 **Vulnerability Management** 旁边补了「**especially in the context of software**」——漏洞管理主要是在软件这个语境下说的。
- 在 **Employee/User Education** 旁边补了「**e.g. how to detect phishing attacks**」——培训的具体例子就是识别钓鱼。

这六件事的排列顺序本身有信息：从**「谁能进来」**（访问控制）到**「进来会被恶意软件打」**（网络安全）到**「进来了也读不懂」**（加密）到**「别留可被利用的洞」**（漏洞管理）到**「防不住之后怎么收拾」**（事件响应）到**「人是最弱的一环」**（培训）。它对应的是「把攻击者挡在门外、挡住之后止损、止损之后恢复」的完整纵深。

---

## 2. 现状：为什么更难了

第 5 页列了八条，按「威胁在变大、边界在扩张、能力在变化」可以分成三组：

| 组 | 条目 | 一句感想 |
|---|---|---|
| 威胁在变大 | 问题复杂且不断演化（complex and constantly evolving） | 没有一劳永逸的方案 |
| | 攻击的频率与严重程度都在上升 | |
| | **勒索软件**（rise of ransomware） | 批注：**黑客锁住你的系统，要钱才把访问权还你** |
| | 网络犯罪的成本预计 2025 年达到**每年 10.5 万亿美元** | 讲义给的量级，用于说明经济规模 |
| 边界在扩张 | **攻击面在扩大**：IoT、计算无处不在 | 每多一台联网设备就多一个入口 |
| | **云安全挑战** | 数据和使用者不再在同一个边界里 |
| | **自主系统与 AI 用得越来越多** | 这一条既是挑战也是第 7–8 页的方向 |
| 能力在变化 | **网络安全人才短缺** | 第 14 页有数字 |
| 批注 | **对用户数据隐私的担忧上升** | 第 9 页接着讲 |

这一页的结构其实是「**难度在涨、边界在外扩、人在变少**」。后面六个方向就是针对这三组问题来的：隐私对应数据边界，零信任对应传统边界失效，基础设施韧性对应「一旦被打到就会很严重」，社会安全对应「攻击目标不一定是机器，也可以是人」，量子对应「现在看起来安全的东西将来不一定安全」。

---

## 3. 六个方向：一张地图

第 6 页把后半讲的内容一次列出来：

| # | 方向 | 一句话 | 上游 / 下游 |
|---|---|---|---|
| 1 | **The Role of AI in Cybersecurity** | AI 用来做安全；AI 本身也要安全 | 双向，第 7–8 页 |
| 2 | **Privacy** | 数据要用来训模型，又不能让个体暴露 | 差分隐私、联邦学习，第 9 页 |
| 3 | **Zero Trust Security** | 谁都不信，先验证 | MFA、网络分段、加密，第 10 页 |
| 4 | **Infrastructure Resilience** | 关键基础设施怕打，而且互相连着 | 智能电网、管道、交通、金融，第 11 页 |
| 5 | **Social Cybersecurity** | 人的行为也能被预测、被改变 | 错误信息、极化、暴力外溢，第 12 页 |
| 6 | **Quantum Computing** | 让暴力破解变可行，改写「安全」的前提 | 第 13 页 |

总览页之后，第 7–13 页每个方向一页（第 1 个方向两页）。

---

## 4. 方向一：AI 与安全是双向的

### 4.1 AI for cybersecurity：AI 当工具

第 7 页列的是「AI 能做安全里的什么」：

- **自主的威胁检测与响应**：faster and more effective
- **异常检测 / 欺诈检测**
- **自动检查软件里的「bug」**——批注补了 **and vulnerabilities**
- **限制与挑战**：公平性（fairness）与可解释性（explainability）

手写批注在这里写了一句关键的转折：

> **adversarial Machine Learning is a potential issue** → **We need "Robust" AI solutions for Cybersecurity**

也就是说：ML 模型本身也是攻击面。对抗样本可以让检测器看错，所以「用 AI 做安全」的下一步是「**让做安全的 AI 抗攻击**」。这和第 8 页正好接上。

### 4.2 Cybersecurity for AI：AI 本身也要被保护

第 8 页把主标题反过来。这一页的框题是 **Cybersecurity for AI**，旁边批注：

> **Novel cybersecurity challenges introduced by AI.**

三条：

| 面临的挑战 | 意思 |
|---|---|
| **Decentralized Machine Learning** | 去中心化学习带来的新风险——批注指向的正是 **Federated Learning** |
| **Resilience to Data Injection Attacks** | 抗数据注入：批注画了一张小图，一个**恶意节点**可以往模型里注入 **"bad" / "wrong"** 数据 |
| **Privacy-Preserving Machine Learning** | 隐私保护的 ML，第 9 页展开 |

这一页的两件事值得记住：

1. **「分布式」不等于「更安全」**。联邦学习把数据留在本地，但也把信任问题换成了「**哪个参与者的梯度是假的**」——第 8 页的批注就是这个意思。
2. **AI 不是中立的工具**：它是被数据训练的，所以「输入被污染」就等于「模型被改写」。

### 4.3 这一节的一句话

**AI for cybersecurity（用 AI 防）和 cybersecurity for AI（防 AI 被攻击）不是两个方向，是同一个问题的两面。**

---

## 5. 方向二：数据隐私

第 9 页的出发点是：**ML/AI 越来越需要收集和共享数据**。于是有三类问题：

| 问题 | 讲义的说法 |
|---|---|
| **意外的数据泄露** | unintended data leaks（网络攻击的结果） |
| **采集过度** | apps/devices collecting "too much" data |
| **告知太复杂** | privacy notices are too complex for most users |

第三条旁边有一条批注：**privacy labels similar to nutrition labels in packaged foods**——像食品包装上的营养成分表那样，用一个标准化的标签把「采集了什么」写清楚。

对应的三项隐私保护技术：

| 技术 | 一句话 | 批注 |
|---|---|---|
| **Differential Privacy** | 差分隐私：共享之前往数据里**加噪声** | 「add 'noise' to the data before sharing」 |
| **Privacy-Utility Trade-off** | 噪声越大越隐私，但数据越不可用——这是一个权衡 | 没有免费午餐 |
| **Federated ML** | 数据不出设备，只把**梯度**发给中心节点 | 下面这段批注解释得最清楚 |

关于联邦学习，批注的原文是：

> **Rather than sharing your raw data, devices only share the "gradient" with the central node, i.e., how their local data performs with a certain set of parameters of the ML model.**

翻成笔记的话：**设备不交原始数据，只交「在当前模型参数下，我这份数据让损失往哪边下降」**。中心节点把大家的梯度汇总，模型往前走一步。

把三联关系写清楚：

- 差分隐私：**在数据上加噪声**，换一个「个体是否在数据集中」的统计保证；代价是效用。
- 隐私-效用权衡：不是可选项，是恒等式——加多少噪声决定了剩下多少信息。
- 联邦学习：**不动数据，动模型**；隐私更近一步，但多了「恶意参与者」这条新的攻击面（正好回到第 8 页）。

---

## 6. 方向三：零信任

第 10 页的标题句就是全部原则：

> **Do NOT trust any device, user, or application – verify before granting access.**
> （不要信任任何设备、用户或应用——给访问之前先验证。）

手段与效果：

| 手段 | 效果 |
|---|---|
| **多因素认证**（MFA） | 单靠密码不够 |
| **网络分段**（network segmentation） | 一块被攻破不等于全网络失守 |
| **加密**（encryption） | 传输与存储中都看不懂 |

三条好处：

1. **降低内部威胁的风险**（reduces the risk of insider threats）——内部人也被当作「需要验证的人」。
2. **阻止攻击者的横向移动**（prevents lateral movement）——分段让「从一台机器走到另一台」变难。
3. **把数据泄露的影响降到最小**（minimizes the impact of data breaches）——假设一定会漏，只求漏得少。

零信任说的是一个**假设的更换**：从「内网是可信的边界，外面不可信」换成「**没有任何位置天然可信**」。

---

## 7. 方向四：基础设施韧性

第 11 页四条：

- **关键基础设施现在既怕网络攻击，也怕物理攻击**（vulnerable to cyber and physical attacks）
- 典型对象：**智能电网、油气管线、制造、交通、金融系统**等
- 关键基础设施**彼此越来越互相依赖**（increasingly interdependent）
- 通常需要**多学科、基于风险**的安保方法（multi-disciplinary, risk-based approach）

这一页没给公式，它给的是一个性质：**韧性（resilience）关心的不是一个系统「不被打」，而是被打之后还能不能继续工作**。互相依赖是关键的难点——一个节点的故障会通过依赖关系传出去。

---

## 8. 方向五：社会安全

第 12 页给了定义：

> **An emerging field focusing on understanding, predicting, and controlling changes in human behavior, and their social, cultural and political outcomes.**
> （研究、预测并试图控制人的行为变化及其社会、文化、政治后果的新领域。）

四个议题，每个下面各挂一件具体的事：

| 议题 | 具体问题 |
|---|---|
| **错误信息在社交媒体上传播**（spread of misinformation） | 检测与缓解（detection and mitigation） |
| **信息的变异与演化**（information mutations and evolution） | 预测从社交媒体**外溢到现实暴力**（spill-over from social media to material violence） |
| **多种相关观点同时传播**（simultaneous spread of multiple correlated opinions） | 对**人群极化**的影响（impact on population polarization） |

页角的批注解释了「极化」：**一个极化的人群，就是 50% 的人相信的恰好是另外 50% 的人所相信的反面**。

这一页可以当成「信息传播动力学」的题目清单：错误信息不是静态的，它会**变异**、会**互相交织**、会**溢出到线下**。这也是为什么它叫「社会」安全而不是「网络」安全——被攻击的对象是人的判断。

---

## 9. 方向六：量子计算

第 13 页：

- 一种新范式：**更快、更高效的计算，可能改写网络安全**
- 现有加密方法大多依赖**攻击在计算上不可行**（computational infeasibility of attacks）
- 量子计算机**可以让暴力破解变得可行**，从而破掉许多现有加密算法
- 量子计算**也可能给攻击者提供利用系统和网络漏洞的新机会**

这一页的逻辑链短但完整：**安全 = 攻击代价高；量子 = 把某些攻击的代价打下来**。于是对称/非对称加密的假设（像 RSA 依赖的大数分解难、以及依赖穷举难的那类）都要重新审一遍。

---

## 10. 人才缺口

第 14 页给的是两个数字：

- **美国：314,000 个岗位空缺**
- **全球：350 万个岗位空缺**

以及六种方向不同的岗位：

| 岗位 | 干什么 |
|---|---|
| **Researcher** | 研究新的攻击与防御 |
| **Security analyst** | 监控、分析安全事件 |
| **Incident responder** | 出事后到场处理 |
| **Penetration tester** | 扮演攻击者找漏洞 |
| **Risk assessor** | 评估风险与合规 |
| **Cybersecurity manager** | 管团队与策略 |

「Diverse roles and specializations」这句的重点是：**这不是一个岗位，而是一条从研究到运维的谱**。所以第 15 页的结尾说「**You can contribute!**」——不是客套话，而是这页在说明缺口覆盖了各类背景。

---

## 11. 术语对照

| 中文 | 英文 | 一句话 |
|---|---|---|
| 访问控制 | access control | 限定谁能访问什么，含认证、授权、审计 |
| 多因素认证 | multi-factor authentication (MFA) | 不止一种证据 |
| 入侵检测 / 防御 | intrusion detection / prevention system | 发现 / 拦下可疑网络流量 |
| 漏洞管理 | vulnerability management | 找洞并打补丁 |
| 事件响应 | incident response | 出事后的预案与恢复 |
| 勒索软件 | ransomware | 锁住系统，要钱才还访问权 |
| 攻击面 | attack surface | 可被攻击的入口总和 |
| 零信任 | zero trust | 不信任任何设备/用户/应用，先验证 |
| 网络分段 | network segmentation | 把网络切成块，限制横向移动 |
| 横向移动 | lateral movement | 攻击者从一台机器走到另一台 |
| 关键基础设施 | critical infrastructure | 电网、管道、制造、交通、金融等 |
| 韧性 | resilience | 被打之后还能继续工作的能力 |
| 差分隐私 | differential privacy | 加噪声，换取个体层面的统计保证 |
| 隐私-效用权衡 | privacy-utility trade-off | 越隐私越不好用 |
| 联邦学习 | federated learning | 数据不出设备，只传梯度 |
| 数据注入攻击 | data injection attack | 往训练数据里塞坏样本 |
| 对抗机器学习 | adversarial machine learning | 用精心构造的输入骗过模型 |
| 社会安全 | social cybersecurity | 错误信息、极化、线下暴力外溢 |
| 量子计算 | quantum computing | 让某些「计算上不可行」变成可行 |

---

## 12. 六个容易想反的地方

1. **「用 AI 做安全，所以更安全」**。第 7 页的批注把这句话堵死了：模型本身是攻击面（adversarial ML）。所以「AI for security」的下一句必须是「**robust AI**」。
2. **「联邦学习就等于隐私」**。它只解决了「原始数据不外传」，第 8 页的批注提醒了新的问题：**恶意节点可以注入坏数据**。隐私和安全是两条不同的账。
3. **「差分隐私就是把数据加密」**。不是。加密是「看不到」，差分隐私是「**看得到统计性质，看不到个体**」——加的是噪声，换的是保证。
4. **「零信任是一种产品」**。第 10 页的第一句是原则而不是产品：不在任何位置预设信任。MFA、分段、加密只是这条原则的三个落点。
5. **「关键基础设施各管各的」**。第 11 页专门说了「越来越互相依赖」——所以韧性是系统之系统的问题，不能用单点防护的思路解决。
6. **「社会安全的对象是平台」**。第 12 页的对象是**人的行为与判断**：错误信息、变异、外溢、极化。这正是它区别于传统网络安全的地方。

---

## 13. 一页纸记忆版

```text
网络安全 = 防 / 检 / 应 三条线，六个组成部分：
   访问控制 · 网络安全 · 数据加密 · 漏洞管理 · 事件响应 · 员工培训
   加密的作用：前两道防线失守时的止损

现状：更复杂、更频繁、勒索软件、攻击面（IoT/云）、自主与 AI、人才少、隐私担忧

六个方向（第 6 页）：
   1 AI 与安全（双向）  2 隐私  3 零信任
   4 基础设施韧性       5 社会安全  6 量子

AI for security ：自主检测响应 / 异常与欺诈 / 自动查漏洞
                 限制：公平、可解释、对抗样本 → 需要 robust AI
security for AI ：去中心化、抗数据注入、隐私保护 ML
隐私：差分隐私（加噪）· 隐私-效用权衡 · 联邦学习（只传梯度）
零信任：不信任任何设备/用户/应用；MFA · 分段 · 加密
韧性：电网/管道/制造/交通/金融，互相依赖，跨学科风险方法
社会安全：错误信息 · 变异与演化 · 外溢到暴力 · 极化（50 对 50）
量子：现有加密靠「计算不可行」；量子让暴力破解可行，也开新攻击面
人才：美国 314,000 / 全球 350 万；从研究到运维的六类岗位
```

---

## 14. 原幻灯片

**第 1 页 · 标题**

![Lecture 10a 第 1 页：Machine Learning in Cybersecurity，CMU 的 Osman Yağan](/images/ml-in-cybersecurity/p01.jpg)

**第 2 页 · 目录：The Future of Cybersecurity**

![Lecture 10a 第 2 页：从现状到六个新兴方向，最后是人才](/images/ml-in-cybersecurity/p02.jpg)

**第 3 页 · 什么是网络安全**

![Lecture 10a 第 3 页：定义 + prevent/detect/respond + 六个组成部分](/images/ml-in-cybersecurity/p03.jpg)

**第 4 页 · 六个组成部分逐条解释**

![Lecture 10a 第 4 页：访问控制、网络安全、加密、漏洞管理、事件响应、培训](/images/ml-in-cybersecurity/p04.jpg)

**第 5 页 · 当前形势：八个压力**

![Lecture 10a 第 5 页：勒索软件、攻击面、云、自主系统、人才缺口；批注写了勒索软件与隐私担忧](/images/ml-in-cybersecurity/p05.jpg)

**第 6 页 · 六个新兴方向**

![Lecture 10a 第 6 页：AI、隐私、零信任、基础设施韧性、社会安全、量子](/images/ml-in-cybersecurity/p06.jpg)

**第 7 页 · AI for cybersecurity**

![Lecture 10a 第 7 页：自主威胁检测、异常检测、自动查漏洞；批注补了对抗机器学习与 robust AI](/images/ml-in-cybersecurity/p07.jpg)

**第 8 页 · Cybersecurity for AI**

![Lecture 10a 第 8 页：去中心化 ML、抗数据注入、隐私保护；批注画了恶意节点注入数据](/images/ml-in-cybersecurity/p08.jpg)

**第 9 页 · 数据隐私**

![Lecture 10a 第 9 页：三类问题；差分隐私、隐私-效用权衡、联邦学习；批注解释梯度](/images/ml-in-cybersecurity/p09.jpg)

**第 10 页 · 零信任**

![Lecture 10a 第 10 页：不信任任何设备/用户/应用；MFA、分段、加密](/images/ml-in-cybersecurity/p10.jpg)

**第 11 页 · 基础设施韧性**

![Lecture 10a 第 11 页：关键基础设施、互相依赖、多学科风险方法](/images/ml-in-cybersecurity/p11.jpg)

**第 12 页 · 社会安全**

![Lecture 10a 第 12 页：错误信息、变异、外溢到暴力、极化；批注解释了 50/50](/images/ml-in-cybersecurity/p12.jpg)

**第 13 页 · 量子计算**

![Lecture 10a 第 13 页：现有加密靠计算不可行；量子让暴力破解可行](/images/ml-in-cybersecurity/p13.jpg)

**第 14 页 · 人才缺口**

![Lecture 10a 第 14 页：美国 314,000、全球 350 万空缺；六种岗位](/images/ml-in-cybersecurity/p14.jpg)

**第 15 页 · 总结**

![Lecture 10a 第 15 页：新兴趋势与挑战，机会很多](/images/ml-in-cybersecurity/p15.jpg)

**第 16 页 · 致谢与 Q&A**

![Lecture 10a 第 16 页：Thank you! Q&A，讲者邮箱](/images/ml-in-cybersecurity/p16.jpg)
