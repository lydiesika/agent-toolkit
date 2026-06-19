# Multi-Agent Module — 多 Agent 协作与自主运行

> 从简单顺序管道到 RFC 驱动的多 Agent DAG 编排。涵盖 Agent 团队组建、并行任务分解、自主循环架构。

## 核心理念

单个 Agent 的能力有上限。复杂任务需要：
1. **并行探索** — 不同视角同时分析同一问题
2. **Generator/Evaluator 分离** — 生成和审查由不同 Agent 执行
3. **结构化交接** — Agent 之间的信息传递不丢失上下文

## 文件清单

| 文件 | 复杂度 | 内容 |
|------|--------|------|
| [autonomous-loops.md](autonomous-loops.md) | 低→高 | 5 种自主循环架构，从简单 pipeline 到 RFC-DAG |
| [team-builder.md](team-builder.md) | 中 | Agent 团队发现、选择、并行派发、综合 |
| [parallel-execution.md](parallel-execution.md) | 中 | 依赖图驱动的并行任务分解 |

## 使用方式

对于 Agent：需要自主运行或协调多个子 Agent 时，先读取对应的架构文档，选择适合当前任务复杂度的模式。

对于人类用户：当你的任务涉及多 Agent 协作时，告诉 Agent "参考 autonomous-loops 选择合适的架构"。
