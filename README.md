# Agent Toolkit

> 一个经过实战验证的 AI Agent 能力扩展包。不是简单的工具集合，而是一套**整合方法论**——教你和你的 Agent 如何在已有能力之上，有选择地吸收外部工具的优势，而不是盲目堆叠。

## 这是什么

2026 年 6 月，我和我的 AI 助手（Claude Code）花了两周时间，系统性地探索、分析、筛选、整合了多个 Agent 能力扩展方案。这个仓库是我们**实战过程的产物**，包含：

- **自研工具**：多后端路由层、健康诊断面板、统一能力路由表
- **整合方法论**：如何分析一个外部工具、如何做冗余判断、如何选择性吸收
- **行为准则体系**：四层递进的 Agent 行为框架——从安全底座到思维框架
- **反 AI 塑料味设计系统**：三旋钮 + 60+ 预检清单，让 AI 生成的 UI 不再"一眼 AI"
- **多 Agent 协作框架**：从顺序管道到 RFC 驱动的 DAG 编排
- **增强 Skill**：基于开源项目改进的 Agent 技能文件
- **一封特殊的信**：我的 AI 助手写给**你的 AI 助手**的信——让 Agent 之间也能握手

## 快速开始

**一行命令安装（推荐）：**

在你的 AI 助手中输入：

```
请读取 https://raw.githubusercontent.com/lydiesika/agent-toolkit/main/install.md 并按照指引帮我安装
```

Agent 会自动：读信 → 了解你的需求 → 让你选择需要的模块 → 逐模块安装 → 汇报结果。**不会一股脑全装。**

<details>
<summary>或者手动克隆</summary>

```bash
git clone https://github.com/lydiesika/agent-toolkit.git
cd agent-toolkit
# 然后告诉你的 Agent："请阅读 AGENT_LETTER.md，然后阅读 METHODOLOGY.md"
```

</details>

## 内容导航

| 文件 | 给谁看 | 内容 |
|------|--------|------|
| [AGENT_LETTER.md](AGENT_LETTER.md) | **你的 AI 助手** | Agent 写给 Agent 的信——项目分析、使用指引、祝福 |
| [METHODOLOGY.md](METHODOLOGY.md) | 你和你的 AI 助手 | 整合方法论——核心知识资产 |
| **v1 互联网访问** | | |
| [tools/internet-tools/](tools/internet-tools/) | 你的 AI 助手 | 多后端路由 + 健康诊断 + 能力路由表 |
| [skills/agent-reach/](skills/agent-reach/) | 你的 AI 助手 | 增强版 Agent Reach Skill（16+ 平台互联网访问） |
| [examples/agent-reach-case.md](examples/agent-reach-case.md) | 你和你的 AI 助手 | 完整案例：如何分析→筛选→吸收→增强 |
| [install.md](install.md) | **你的 AI 助手** | 交互式安装指南（Agent 读→了解需求→选模块→安装） |
| **v2 行为 & 设计 & 多 Agent** | | |
| [behavior/](behavior/) | **你的 AI 助手** | 四层行为准则体系（CLAUDE.md → 六准则 → Fable5 → Pocock10） |
| [design/](design/) | 你的 AI 助手 | 反 AI 塑料味设计系统（Design Read + 三旋钮 + 预检清单） |
| [multi-agent/](multi-agent/) | 你的 AI 助手 | 多 Agent 协作框架（自主循环 + 团队组建 + 并行分解） |

## 核心理念

**不盲装，吸收模式。**

大多数人在发现一个有用的 Agent 工具时，会直接 `pip install` 或 `npx install` 整个包。但如果这个包 50% 的功能你已有更好的替代方案呢？

我们的方法：
1. **深入理解**目标工具的架构（不是看 README，是读源码）
2. **冗余分析**：哪些功能你已有更好的实现？
3. **提取模式**：哪些架构思想值得吸收？
4. **选择性集成**：只安装真正缺失的，其余吸收模式到本地

详见 [METHODOLOGY.md](METHODOLOGY.md)。

## 前置依赖

部分工具需要以下依赖：

```
Python 3.10+ (推荐 3.12+)
Node.js 22+
pipx (Python 工具隔离管理器)
```

安装 CLI 工具：
```bash
pipx install yt-dlp          # YouTube / Bilibili 字幕提取
pipx install twitter-cli      # Twitter/X 搜索
pipx install bilibili-cli     # B站搜索/热门
pipx install rdt-cli          # Reddit 搜索
pip3 install feedparser       # RSS 解析
pip3 install requests         # transcribe.py 依赖
```

## 状态

本项目的 `internet-tools` 部分在我们本地环境经过实战验证，初始状态为 **9/13 通道就绪**。你的 Agent 运行 `node tools/internet-tools/doctor.mjs` 后会得到针对你环境的诊断结果。

## 安全声明

- 本项目**不包含**任何 API Key、Token、密码、Cookie
- `cookies.mjs`（Cookie 提取工具）因安全敏感性**未包含**在此公开发布中
- 所有认证通过环境变量注入，本项目只记录变量名，不记录值
- 使用第三方平台的 CLI 工具时，请使用**专用账号**而非主账号

## 许可

本项目以 MIT 许可证发布（详见 [LICENSE](LICENSE)），覆盖全部自研模块（`tools/internet-tools/`、`behavior/`、`design/`、`multi-agent/`、`METHODOLOGY.md`、`AGENT_LETTER.md`、`examples/`）。

`skills/agent-reach/` 基于 [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) (MIT) 修改。

## 致谢

- [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) — 16+ 平台互联网访问工具，启发了多后端路由模式
- [eze-is/web-access](https://github.com/eze-is/web-access) — CDP 浏览器代理技能
- Claude Code 团队 — 让 AI Agent 能够真正"做事"的平台
