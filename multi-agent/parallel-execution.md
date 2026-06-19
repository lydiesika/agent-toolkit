# Parallel Execution Optimizer — 并行任务分解

> 依赖图驱动的并行任务分解。加速的前提是不丢正确性。

---

## 核心模式

把"快"转化为依赖图，而非凭直觉并发。

1. **定义目标和完成信号** — 什么是"做完"？
2. **拆分为通道** — 独立的工作线
3. **标注每通道** — parallel / sequential / gated
4. **并行跑独立检查** — 读文件、搜索、API 查询
5. **隔离写入** — 按文件、worktree、分支隔离
6. **验证后合并** — 有证据表明通道兼容后才合并
7. **用验证表结束** — 不是模糊的"快了"

---

## 通道矩阵

大任务执行前，先画一张紧凑矩阵：

```text
通道              | 可并行？ | 写入面       | 风险   | 验证方式
Repo scan         | yes      | none         | low    | rg/git status
Backend patch     | maybe    | src/api      | medium | unit tests
Frontend patch    | maybe    | app/components| medium | browser screenshot
Deploy readback   | after    | remote       | high   | live URL + logs
```

**只并行写入面不碰撞的通道。**

---

## 执行规则

- 批量文件读取、搜索、状态检查、元数据查询
- 大规模不相关的实现通道用隔离 worktree
- 长时间运行的测试/构建/部署在独立 session 中启动，然后主动轮询
- 如果某通道发现会改变计划的阻塞，暂停依赖通道并更新矩阵
- 永远不要让后台进程存活超过当前轮次（除非用户明确要求持续服务）
- 不要并行化破坏性命令、迁移、同一表的写入、或影响线上客户的操作

---

## 输出格式

```text
Parallel execution result:
- Lanes run: 5
- Lanes completed: 4
- Blocked lane: deploy readback, waiting on DNS propagation
- Fast path found: batched repo scan + focused tests
- Verification: lint pass, unit pass, live smoke pass
```

---

## 失败模式

- 更多并发 → 冲突编辑
- 测量工具速度而非任务速度
- 在正确性被证明前就把"快"当"做完"
- 忘记轮询正在运行的 session
- 在成功摘要下隐藏跳过的检查
