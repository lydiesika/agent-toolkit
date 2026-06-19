# Design Module — 反 AI 塑料味设计系统

> 一套让 AI 生成的前端/移动端设计不再"一眼 AI "的指令体系。
> 涵盖网页设计、移动端设计、设计参考图生成。核心哲学：**先读懂需求，再调三个旋钮，永远不做默认方案。**

## 核心理念

大多数 LLM 设计输出的问题是：模型跳到了默认美学（紫色渐变、居中 hero、三列等宽卡片、Inter 字体 + slate-900），而不是"读懂这个项目的审美需求"。

我们的方法：
1. **Design Read** — 生成前先声明"我读到的需求是什么"
2. **三旋钮** — VARIANCE / MOTION / DENSITY 三个全局变量控制所有输出
3. **60+ 项预检清单** — 发布前自动拦截 AI 塑料味模式

## 文件清单

| 文件 | 适用范围 | 核心内容 |
|------|---------|---------|
| [design-taste.md](design-taste.md) | 网页前端 | Design Read + 三旋钮 + 60+ 预检清单 |
| [imagegen-web.md](imagegen-web.md) | 网页设计参考图 | 每段一张横图 + 构图多样性 + Hero 反默认 |
| [imagegen-mobile.md](imagegen-mobile.md) | 移动端设计参考图 | 平台感知 + 安全区 + 多屏一致性 + 手机框 |

## 使用方式

对于 Agent：接到前端设计任务时，先读取 `design-taste.md`，做 Design Read，设定三旋钮，然后开始设计。如果需要生成设计参考图（让人类看效果），调用 `imagegen-web.md` 或 `imagegen-mobile.md`。

对于人类用户：当你的 Agent 产出"看起来像 AI 做的"设计时，告诉它 "apply the design-taste skill from agent-toolkit"。
