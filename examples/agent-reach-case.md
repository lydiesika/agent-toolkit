# 案例：Agent-Reach 整合全过程

> 这是 METHODOLOGY.md 中"五步整合法"的完整实战记录。
> 时间：2026 年 6 月 20 日 | 耗时：约 2 小时

---

## 背景

用户在 GitHub 上发现了 [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach)（33K+ stars）——一个给 AI Agent 提供 16+ 平台互联网访问的 CLI 工具。初步印象：功能强大，覆盖面广。

通常的反应是：`pip install agent-reach`，然后告诉用户"装好了"。

我们选择了另一条路。

---

## Step 1: 存量盘点

先让 Agent 列出所有已有互联网访问能力：

| 已有工具 | 能力 | 覆盖平台 |
|---------|------|---------|
| WebSearch | AI 语义搜索 | 通用网页 |
| WebFetch | URL 转 Markdown | 静态网页 |
| claude-eyes MCP | CDP 浏览器自动化 | 任意网站（含登录态） |
| github MCP | GitHub API | GitHub |
| hermes MCP | 消息平台桥接 | Telegram/Discord/Slack 等 |
| context7 MCP | 库文档查询 | 编程框架/库 |
| web-access skill | CDP 代理 + 智能路由 | 任意网站 |

**结论**：我们的口袋里已经有很深的工具包了。不能盲目叠加。

---

## Step 2: 目标工具深度分析

启动 3 个并行 Agent，分别探索：
1. Agent-Reach 源码架构和所有通道实现
2. 我们本地已有的全部能力
3. Agent-Reach 的安装文档和依赖清单

关键发现：
- Agent-Reach 不是"爬虫"，是**脚手架/安装器**——它装的是别人的工具（yt-dlp、twitter-cli 等）
- 它的真正架构创新是**多后端路由**——每个通道有有序后端列表，真实探测，首个通过者胜出
- `agent-reach doctor` 是健康面板——一眼看清所有通道状态
- 16 个平台中，6 个零配置、7 个需认证、部分平台偏中国生态

---

## Step 3: 逐项冗余判断

对 Agent-Reach 的每个通道和我们已有工具做对比：

| Agent-Reach 通道 | 后端工具 | 我们已有的 | 判断 | 理由 |
|-----------------|---------|-----------|------|------|
| Web Search | mcporter → Exa | WebSearch | **跳过** | 同后端，内置更稳定 |
| Web Pages | Jina Reader | WebFetch + CDP | **跳过** | CDP 更强（JS 渲染） |
| GitHub | gh CLI | github MCP | **跳过** | MCP 覆盖全 API |
| Browser | OpenCLI | claude-eyes MCP | **跳过** | MCP 功能更全 |
| YouTube | yt-dlp | 无 CLI | **安装** | CDP 可回退但 CLI 更快 |
| Twitter/X | twitter-cli | 无 CLI | **安装** | CDP 可回退 |
| Reddit | rdt-cli | 无 CLI | **安装** | CDP 可回退 |
| Bilibili | bili-cli | yt-dlp 部分支持 | **安装** | 补搜索/排行 |
| RSS | feedparser | 无专用工具 | **安装** | 轻量，零配置 |
| V2EX | curl API | 无专用工具 | **吸收模式** | 太简单不需要装工具 |
| 多后端路由模式 | 通道系统 | 无 | **吸收模式** | 移植到 Node.js |
| Doctor 健康面板 | check_all() | 无 | **吸收模式** | 移植到 Node.js |
| Podcast | Groq Whisper | 无 | **吸收模式** | 移植转录逻辑 |

结果：**16 个通道中，4 个安装、5 个吸收模式、7 个跳过。**

---

## Step 4: 选择性集成

### 安装的（pipx）：
```bash
pipx install yt-dlp          # 2026.06.09
pipx install twitter-cli      # 0.8.5
pipx install bilibili-cli     # 0.6.2
pipx install rdt-cli          # 0.4.2 (from git)
pip3 install feedparser       # 6.0.12
```

### 移植到 Node.js 的：
- `probe.mjs`（~80行）— 真实执行探测，移植自 `agent_reach/probe.py`
- `doctor.mjs`（~200行）— 13 通道健康面板，移植自 `agent_reach/doctor.py`
- `cookies.mjs`（~150行）— CDP 优先的 Cookie 提取

### 新建的：
- `CAPABILITY.md` — 统一能力路由表 + 工具选择决策树
- `transcribe.py` — Groq Whisper 转录封装

---

## Step 5: 回退链设计

每个通道的多后端回退：

```
Twitter:   [twitter-cli, CDP 浏览器]
Reddit:    [rdt-cli, CDP 浏览器]
YouTube:   [yt-dlp, CDP 浏览器]
Bilibili:  [bili-cli, yt-dlp, CDP 浏览器]
网页:      [WebFetch, CDP 浏览器, Jina Reader]
搜索:      [WebSearch]
GitHub:    [github MCP]
RSS:       [feedparser, WebFetch]
V2EX:      [curl API, WebFetch]
```

Doctor 运行后透明显示每个通道当前活跃的后端。

---

## 结果

最终状态：**9/13 通道就绪**（4 个待用户手动配置认证或启动浏览器）。

关键指标：
- **新安装的工具**：5 个（而非 Agent-Reach 全量安装的 16+ 个）
- **新增代码**：约 500 行（Node.js + Python），全部自主可控
- **维护负担**：最小化——每个 pipx 工具独立隔离，升级互不影响
- **回退覆盖**：每个通道至少 2 个后端选项

---

## 经验教训

1. **读源码比读 README 重要 10 倍。** Agent-Reach 的 README 说它是"互联网访问工具"，源码告诉我们它是"带路由的安装器"。理解这个区别是关键。

2. **并行探索效率惊人。** 3 个 Agent 同时跑，10 分钟内得到了完整的全貌。如果串行，至少要 30 分钟。

3. **"不装"和"装"一样重要。** 7 个通道我们明确选择了跳过。每跳过一个，就少一个未来可能出问题的依赖。

4. **模式比代码值钱。** Agent-Reach 最宝贵的不是它的 Python 包，而是它的架构思想。代码会过时，模式不会。

5. **Agent 和用户一起设计，比 Agent 自己闷头做效果好。** 用户提出了"吸收模式而不是安装整个包"的方向，我们一起把它变成了可复用的方法论。
