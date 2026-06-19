# Team Builder — Agent 团队组建

> 从 Agent 目录中发现、选择、并行派发 Agent 团队。解决"有哪些 Agent 可用、应该用哪些"的发现问题。

---

## 何时使用

- 你有多个 Agent 角色定义（markdown 文件），需要为某任务挑选合适的
- 需要组建跨领域临时团队（如 Security + SEO + Architecture）
- 想在决定前浏览有哪些 Agent 可用

---

## 工作原理

### Step 1: 发现可用 Agent

通过 `claude agents` 命令获取完整 Agent 列表：
- **Plugin Agent**：前缀 `plugin-name:`（如 `everything-claude-code:security-reviewer`）
- **用户 Agent**：无前缀，从 `~/.claude/agents/` 或 `./agents/` 读取 markdown
- **内置 Agent**：Explore、Plan 等——默认跳过，除非用户明确要求

### Step 2: 按领域组织

**子目录布局**（推荐）— 领域从文件夹名推断：
```
agents/
├── engineering/
│   ├── security-engineer.md
│   └── software-architect.md
├── marketing/
│   └── seo-specialist.md
```

**扁平布局** — 领域从文件名前缀推断（2+ 文件共享前缀才算一个领域）：
```
agents/
├── engineering-security-engineer.md
├── engineering-software-architect.md
├── marketing-seo-specialist.md
```

### Step 3: 展示领域菜单

```
Available agent domains:
1. Engineering — Software Architect, Security Engineer
2. Marketing — SEO Specialist, Content Strategist
3. General — Code Reviewer, TDD Guide

Which domains do you want to involve?
```

### Step 4: 并行派发 + 综合

选定 Agent 后：
1. 每个 Agent 独立并行执行
2. 各自产出结果
3. 综合 Agent 合并所有产出为统一交付物

---

## Agent 文件格式

```markdown
# Agent Name
Short description of what this agent does.

## Identity
You are a [role]. Your expertise is [domain].

## Rules
1. Rule one
2. Rule two

## Workflow
1. Step one
2. Step two

## Deliverables
- Item one
- Item two
```

第一个 `# Heading` 是 Agent 名称，第一段是描述。
