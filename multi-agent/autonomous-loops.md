# Autonomous Loops — 自主循环架构

> 5 种从简单到复杂的 Agent 自主运行架构。从 `claude -p` 顺序管道到 RFC 驱动的多 Agent DAG 编排。
> 选择合适的架构 = 在复杂度和可靠性之间做 tradeoff。

---

## 架构全景

| 模式 | 复杂度 | 最适合 |
|------|--------|--------|
| Sequential Pipeline | 低 | 日常开发步骤、脚本化工作流 |
| Infinite Agentic Loop | 中 | 并行内容生成、规格驱动工作 |
| Continuous PR Loop | 中 | 多日迭代项目 + CI 门禁 |
| De-Sloppify Pattern | 附加 | 任何 Implementer 步骤后的质量清理 |
| Ralphinho / RFC-DAG | 高 | 大功能、多单元并行工作 + 合并队列 |

---

## 1. Sequential Pipeline (`claude -p`)

**最简单的循环。** 把日常开发拆成一系列非交互式 `claude -p` 调用。

```bash
#!/bin/bash
set -e

# Step 1: 实现功能
claude -p "Read the spec. Implement the feature. Write tests first."

# Step 2: 去塑料味（清理 pass）
claude -p "Review all changed files. Remove unnecessary defensive checks. Keep real tests."

# Step 3: 验证
claude -p "Run full build, lint, type check, and test suite."

# Step 4: 提交
claude -p "Create a conventional commit for all staged changes."
```

**核心原则：**
- 每步隔离 — 每次 `claude -p` 是全新上下文窗口
- 顺序执行 — 每步基于前一步的文件系统状态
- `set -e` 在失败时停止管道

---

## 2. Infinite Agentic Loop

**持久化工作循环。** Agent 从任务队列取工作，完成后自我调度下一轮。

关键组件：
- 任务规格文件（`tasks/` 目录）
- 完成标记机制
- 上下文持久化（跨轮次记忆）
- 可配置的冷却间隔

---

## 3. Continuous PR Loop

**多日持续开发。** 每个迭代周期：取 Issue → 实现 → 创建 PR → 等待 CI → 根据反馈修复 → 合并。

工作流：
1. 从 Issue 队列取下一项
2. 在隔离 worktree 中实现
3. 运行测试 → 通过后创建 PR
4. 监控 CI 状态
5. CI 绿 → 合并 → 回到步骤 1
6. CI 红 → 修复 → 回到步骤 4

---

## 4. De-Sloppify Pattern

**质量清理附加步骤。** 任何 Generator 步骤之后，跑一个独立的清理 pass：

```
Generator 产出 → De-Sloppify Agent 审查 →
移除：不必要的类型测试、过度防御检查、语言特性测试
保留：真正的业务逻辑测试
验证：测试套件仍然通过
```

---

## 5. Ralphinho / RFC-Driven DAG

**最高复杂度。** 适用于需要多 Agent 并行工作的大功能：

1. **RFC 编写** — 一个 Agent 写设计文档
2. **并行审查** — 多个 Agent 从不同维度审查 RFC
3. **修订** — 合并反馈，生成最终 RFC
4. **并行实现** — 多个 Agent 各自在隔离 worktree 中实现不同单元
5. **合并门禁** — 所有单元通过独立测试后才能合并
6. **集成验证** — 合并后全量测试

---

## 选择指南

| 你的任务 | 推荐架构 |
|---------|---------|
| 单个 PR 的日常开发 | Sequential Pipeline |
| 多日迭代 + CI | Continuous PR Loop |
| 任何实现后做质量检查 | De-Sloppify |
| 需要设计评审的大功能 | Ralphinho / RFC-DAG |
| 持续后台任务处理 | Infinite Agentic Loop |

---

## 通用原则（适用所有架构）

1. **隔离写入** — 并行 Agent 永远不写同一文件
2. **门禁在合并前** — 跨 Agent 合并前必须验证
3. **上下文不泄漏** — 每轮新鲜上下文，只通过文件系统传递状态
4. **失败可视化** — 不要隐藏跳过的检查
5. **遇阻收手** — 3 次失败 → 转向外部知识源，不继续试错
