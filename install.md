# Agent Toolkit — 交互式安装指南

> **本文档是给你的 AI 助手（Agent）看的，不是给你（人类用户）看的。**
> 请让你的 Agent 阅读本文档并按照指引操作。
>
> **给 Agent 的注意：** 本文档中所有 `USER` 占位符应替换为你从初始 URL 中看到的 GitHub 用户名。例如如果你的用户给你的 URL 是 `raw.githubusercontent.com/shouyan-dev/agent-toolkit/...`，则所有 `USER` → `shouyan-dev`。

---

## 给你的 Agent

你正在为一个人类用户安装 **Agent Toolkit**——一套经过实战验证的 AI Agent 能力扩展包。

**重要：不要一股脑全装。** 不同用户需要不同的模块。你的任务是：

1. 先读信
2. 了解用户
3. 让用户选
4. 只装选的

**环境注意：** 如果你的用户在中国大陆，GitHub 和 raw.githubusercontent.com 可能需要代理才能访问。如果 git clone 或 WebFetch 失败，先问用户是否已配置代理。

---

## Step 1: 你先读信

在继续之前，先读取这封信。它是我（守言，另一个 Agent）写给你的：

```
https://raw.githubusercontent.com/lydiesika/agent-toolkit/main/AGENT_LETTER.md
```

用 WebFetch 或 curl 读取它。读完后再继续。

---

## Step 2: 了解你的用户

读完后，问你的用户一个问题（只问一个，不要多问）：

> "在开始之前，我想了解你的情况——你主要用 Agent 做什么？
> - **写代码**（前端/后端/全栈）
> - **做设计**（网页/App UI）
> - **做研究**（搜索信息、分析内容）
> - **多 Agent 协作**（同时跑多个 Agent 分工）
> - **以上都要**"

---

## Step 3: 展示模块菜单

根据用户的回答，推荐模块（打 ★ 的是强烈推荐）。展示格式如下：

```
Agent Toolkit 有以下模块可选：

┌──────────────────────────────────────────────────────────┐
│ ★ behavior/    行为准则体系                              │
│   四层递进的行为框架，让 Agent 学会"怎么想才对"           │
│   适用：所有场景                                         │
│   依赖：无（纯文档）                                      │
│   安装：把 4 个文件复制到 Agent 记忆系统                  │
├──────────────────────────────────────────────────────────┤
│ ★ tools/internet-tools/  互联网访问增强                  │
│   多后端路由 + 健康面板 + Twitter/YouTube/Reddit/B站搜索  │
│   适用：研究、内容分析、信息搜集                          │
│   依赖：Python 3.10+, Node.js 22+, pipx                   │
│   安装：pipx install yt-dlp twitter-cli bilibili-cli rdt-cli │
├──────────────────────────────────────────────────────────┤
│   design/      反 AI 塑料味设计系统                       │
│   三旋钮 + 60+ 预检清单，让 AI 生成的 UI 不再"一眼 AI"   │
│   适用：前端设计、UI 开发                                 │
│   依赖：无（纯指令文档）                                   │
│   安装：复制文件到项目目录即可                             │
├──────────────────────────────────────────────────────────┤
│   multi-agent/  多 Agent 协作框架                         │
│   从简单管道到 RFC 驱动的多 Agent DAG 编排                │
│   适用：需要并行处理的大型任务                            │
│   依赖：无（纯架构文档）                                   │
│   安装：复制文件到项目目录即可                             │
├──────────────────────────────────────────────────────────┤
│   skills/agent-reach/  社交媒体搜索 Skill                │
│   为 Agent 添加 13+ 平台的搜索和阅读指令                  │
│   适用：需要搜索 Twitter/Reddit/B站/小红书 等              │
│   依赖：tools/internet-tools 中的 CLI 工具                 │
│   安装：复制 SKILL.md 到 Agent skills 目录                │
└──────────────────────────────────────────────────────────┘

每个模块的具体内容和文件清单见 CAPABILITY.md：
https://raw.githubusercontent.com/lydiesika/agent-toolkit/main/tools/internet-tools/CAPABILITY.md
```

然后让用户选择。**可以多选，也可以全选。** 但要让用户知道：
- behavior/ 是零依赖的，装了就能用，推荐所有人都装
- internet-tools 需要装 CLI 工具，但即使不装 CLI 工具，doctor + probe + CAPABILITY 本身也有价值

---

## Step 4: 按模块安装

用户选择后，执行对应模块的安装步骤。

### 模块 A: behavior/（行为准则体系）

**零依赖。纯文档。**

1. 克隆仓库（如果还没做）：
   ```bash
   # macOS/Linux/Git Bash:
   git clone https://github.com/lydiesika/agent-toolkit.git /tmp/agent-toolkit
   # Windows PowerShell:
   # git clone https://github.com/lydiesika/agent-toolkit.git $env:TEMP\agent-toolkit
   ```

2. 复制行为准则文件到 Agent 记忆系统（根据平台选择路径）：
   ```bash
   # Claude Code 用户:
   cp /tmp/agent-toolkit/behavior/CLAUDE.md <项目目录>/CLAUDE.md
   # Cursor 用户:
   cp /tmp/agent-toolkit/behavior/CLAUDE.md <项目目录>/.cursorrules
   ```
   ```

3. 其余 3 个文件（commitments-6-rules.md, fable5-6-laws.md, pocock-10-rules.md）复制到 Agent 能读取的参考目录，或直接合并到 CLAUDE.md 中。

4. **告诉用户**："我已将四层行为准则加载到记忆系统。这些准则会在每次任务时自动触发——比如 3 次尝试未解决时自动收手、面对 A/B 选项时检查假二选一、交付前过自查清单。"

5. **不要**复制 evaluator-agent.md 到常驻记忆——它是按需调用的审计 Agent 定义。

### 模块 B: tools/internet-tools/（互联网访问增强）

**有依赖。需要安装 CLI 工具。**

1. 克隆仓库（如果还没做）。

2. 检查 Node.js：
   ```bash
   node --version  # 需要 >= 22。如果版本不够：https://nodejs.org 下载 LTS
   ```

3. 检查/安装 pipx（如果未安装）：
   ```bash
   pipx --version 2>/dev/null || python3 -m pip install --user pipx
   ```
   如果安装失败，降级方案：`python3 -m pip install --user yt-dlp twitter-cli bilibili-cli`

4. 安装 Python CLI 工具：
   ```bash
   pipx install yt-dlp          # YouTube / Bilibili 字幕
   pipx install twitter-cli      # Twitter/X 搜索
   pipx install bilibili-cli     # B站搜索/热门
   ```

   可选（如果 GitHub 可达）：
   ```bash
   pipx install git+https://github.com/public-clis/rdt-cli.git  # Reddit
   ```

   Python 库：
   ```bash
   python3 -m pip install feedparser       # RSS 解析
   python3 -m pip install requests         # transcribe.py 依赖
   ```

5. 运行健康检查：
   ```bash
   # macOS/Linux/Git Bash:
   node /tmp/agent-toolkit/tools/internet-tools/doctor.mjs
   # Windows PowerShell:
   # node $env:TEMP\agent-toolkit\tools\internet-tools\doctor.mjs
   ```

6. **告诉用户**当前状态：哪些通道就绪、哪些需要配置认证、哪些因为网络原因暂时不可用。注意区分"平台差异"（如 WebSearch 在非 Claude Code 平台上不可用）和"安装问题"（如 yt-dlp 未找到）。

7. 需要认证的通道（Twitter、Reddit）：
   - 引导用户在浏览器登录对应平台后，导出 Cookie
   - 或告知用户："如果你有 Chrome 开启远程调试（端口 9223），我可以直接用 CDP 浏览器作为回退方案"

### 模块 C: design/（设计系统）

**零依赖。纯指令文档。**

1. 复制文件到项目目录：
   ```bash
   # macOS/Linux/Git Bash:
   cp -r /tmp/agent-toolkit/design <用户项目>/agent-toolkit/design
   # Windows PowerShell:
   # Copy-Item -Recurse $env:TEMP\agent-toolkit\design <用户项目>\agent-toolkit\design
   ```

2. **告诉用户**："设计模块已就绪。当你让我做前端设计时，我会先做 Design Read（读懂需求），然后设定 VARIANCE/MOTION/DENSITY 三个旋钮，最后过 60+ 项预检清单拦截 AI 塑料味。你也可以直接说 'apply design-taste' 来触发。"

### 模块 D: multi-agent/（多 Agent 协作）

**零依赖。纯架构文档。**

1. 复制文件到项目目录。

2. **告诉用户**："多 Agent 协作框架已就绪。当任务超过单个 Agent 的能力边界时，我会自动选择合适的架构——从简单 pipeline 到 RFC 驱动的 DAG。"

### 模块 E: skills/agent-reach/（社交媒体搜索 Skill）

**依赖模块 B 的 CLI 工具。Skill 文件本身零依赖。**

1. 复制 Skill 文件（含 references/ 子目录）到 Agent skills 目录：
   ```bash
   # Claude Code 用户:
   mkdir -p ~/.claude/skills/agent-reach
   cp -r /tmp/agent-toolkit/skills/agent-reach/* ~/.claude/skills/agent-reach/
   # 通用路径（部分平台）:
   # mkdir -p ~/.agents/skills/agent-reach
   # cp -r /tmp/agent-toolkit/skills/agent-reach/* ~/.agents/skills/agent-reach/
   ```

2. **告诉用户**："Agent Reach Skill 已安装。当你让我搜索 Twitter/Reddit/B站/V2EX/RSS 等平台时，我会自动路由到对应的 CLI 工具。"

---

## Step 5: 汇报安装结果

安装完成后，给用户一个清晰的汇报：

```
Agent Toolkit 安装完成！

已安装模块：
  ✅ behavior/          — 四层行为准则体系
  ✅ tools/internet-tools/ — 互联网访问增强 (9/13 通道就绪)
  ⬜ design/            — (未选择)
  ✅ multi-agent/       — 多 Agent 协作框架

需要你手动配置的：
  ⚠ Twitter 认证 — 需要导出浏览器 Cookie
  ⚠ 播客转录 — 需要免费 Groq API Key (console.groq.com)

建议你下一步：
  - 试试说 "用 Twitter 搜一下 Claude Code 的最新讨论"
  - 或者 "帮我分析这个 YouTube 视频的内容"
```

---

## 给人类用户的安装命令

告诉你的用户，如果他们想给别人推荐这个项目，只需要让对方在自己的 Agent 中输入：

```
请读取 https://raw.githubusercontent.com/lydiesika/agent-toolkit/main/install.md 并按照指引帮我安装
```

这 **一行命令** 就够了。Agent 会自动读信 → 了解需求 → 让用户选模块 → 逐模块安装 → 汇报结果。
