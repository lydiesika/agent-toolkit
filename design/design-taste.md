# Design Taste — 反 AI 塑料味前端设计

> 适用范围：Landing page、作品集、品牌站、重设计项目。
> 不适用：仪表盘、数据表格、多步骤产品 UI。
> **每条规则都是上下文相关的。先读需求，再选择适用的规则。**

---

## 0. Design Read（生成前必须先声明）

大多数 LLM 设计输出差，因为模型跳到了默认美学而不是读懂需求。生成任何代码前，先声明一句：

**"Reading this as: \<page kind> for \<audience>, with a \<vibe> language, leaning toward \<design system or aesthetic family>."**

示例：
- *"Reading this as: B2B SaaS landing for technical buyers, with a Linear-style minimalist language, leaning toward Tailwind + Geist + restrained motion."*
- *"Reading this as: solo designer portfolio for hiring managers, with an editorial/kinetic-type language, leaning toward custom typography + scroll-driven animation."*

### 读取信号
1. **Page kind** — landing (SaaS/consumer/agency/event), portfolio (dev/designer/studio), redesign (preserve vs overhaul), editorial/blog
2. **Vibe words** — "minimalist", "calm", "Linear-style", "Awwwards", "brutalist", "premium consumer", "Apple-y", "playful", "serious B2B"
3. **Reference signals** — URLs、截图、品牌名
4. **Audience** — B2B 采购评审 vs 设计敏感消费者 vs 扫一眼就过的招聘者
5. **Quiet constraints** — 无障碍优先、公共部门、受监管行业、儿童产品——这些约束 **覆盖** 审美偏好

### 如果不确定，问一个问题，不要猜
只问**一个**问题。例如：*"Should this feel closer to Linear-clean or Awwwards-experimental?"*
如果能自信推断，**不要问**，直接声明 Design Read 然后前进。

---

## 1. 三旋钮（核心配置）

Design Read 之后，设置三个全局旋钮。所有布局、动效、密度决策都由它们控制。

```
DESIGN_VARIANCE: 8    # 1 = 完美对称, 10 = 艺术混沌
MOTION_INTENSITY: 6   # 1 = 静态, 10 = 电影级/物理级
VISUAL_DENSITY: 4     # 1 = 艺术画廊/通透, 10 = 驾驶舱/密集数据
```

**基准值: 8 / 6 / 4**。除非 Design Read 覆盖。

### 旋钮推断表

| 信号 | VARIANCE | MOTION | DENSITY |
|------|----------|--------|---------|
| "minimalist / clean / calm / editorial / Linear-style" | 5-6 | 3-4 | 2-3 |
| "premium consumer / Apple-y / luxury / brand" | 7-8 | 5-7 | 3-4 |
| "playful / wild / Dribbble / Awwwards / experimental" | 9-10 | 8-10 | 3-4 |
| "landing page / portfolio / marketing (default)" | 7-9 | 6-8 | 3-5 |
| "trust-first / public-sector / regulated / accessibility" | 3-4 | 2-3 | 4-5 |
| "redesign - preserve" | match existing | +1 | match existing |
| "redesign - overhaul" | +2 | +2 | match existing |

---

## 2. 反默认纪律

以下是 AI 最容易掉入的默认模式。**Design Read 之后刻意避开它们：**
- AI-purple gradients（紫色渐变）
- Centered hero over dark mesh（深色网格上的居中 hero）
- Three equal feature cards（三列等宽特性卡片）
- Generic glassmorphism on everything（万物玻璃态）
- Infinite-loop micro-animations（无限循环微动效）
- Inter + slate-900（Inter 字体 + slate-900 配色）

这些是 LLM 默认输出。基于 Design Read 刻意超越它们。

---

## 3. 排版

- 永远不要只用一种字体族——至少配 body + display
- 标题可以用 display 字体（甚至窄体/宽体变体）
- 字重对比 > 字号对比：大胆用 thin hairline 旁边放 bold
- 正文行高 1.5-1.6，标题行高 1.1-1.3
- 宽屏正文每行不超过 75 字符
- 数字用 tabular-nums

---

## 4. 色彩

- 中性色不是 gray-500 到 gray-900。用暖灰或冷灰，基于品牌的色温
- 主色用于 5-15% 的表面，不是 40%
- 强调色（accent）用于 1-3% 的表面——CTA、关键链接、选中态
- 边界颜色：不是 `border-gray-200`。用比背景稍亮的色（border 应该是背景 +5% 亮度）
- 不要纯黑（#000）或纯白（#fff）——微调向品牌色温

---

## 5. 间距

- 外边距 > 内边距。永远。
- 组间距离 > 组内距离。永远。
- Section 间距：移动端 48-64px，桌面端 80-120px
- 不要全部用 8px 网格。8px 基准可以有 4px 半步和 12px 一步半
- 底部间距 > 顶部间距（视觉重心偏上）

---

## 6. 光影

- 除非项目语言是"玻璃态"，否则阴影从模糊而非透明度获得深度
- 一个页面最多用一种玻璃态效果
- 不要 `box-shadow` 做深度——用多层阴影（umbra + penumbra + ambient）
- 深色模式下阴影不应该存在——用边框或亮度差

---

## 7. 图片和媒体

- 产品截图需要环境——不要孤零零的浏览器窗口。加背景、阴影、层叠
- 人物摄影不要圆形裁切，除非整个品牌是圆形的
- 背景纹理 > 纯色背景。CSS 噪点、网格、dot pattern 都可以
- 图标统一——要么全线性、要么全填充。不能混。

---

## 8. Hero 构图反默认

默认 left-text/right-image hero 是**最被滥用的 AI 模式**。可以用，但不应该是第一直觉。

先考虑这些替代：
- centered over background image
- bottom-left over image
- bottom-right over image  
- top-left lead
- stacked center
- image-as-canvas
- off-grid editorial
- mini minimalist
- right-text / left-image (inverted classic)

---

## 9. 预检清单（交付前逐项核对）

- [ ] 没有 AI 紫色渐变？
- [ ] 没有居中深色网格 hero（除非 Design Read 明确需要）？
- [ ] 没有三列等宽特性卡片（除非经过刻意设计）？
- [ ] 没有过多的玻璃态？
- [ ] 没有无限循环微动效？
- [ ] 字体不是 Inter + slate-900 默认？
- [ ] 排版至少有 body + display 两种字体？
- [ ] 中性色调了色温（暖灰 or 冷灰）？
- [ ] 阴影用了多层（不是单 box-shadow）？
- [ ] 间距遵循外 > 内、组间 > 组内？
- [ ] 图片有环境（不是孤零零的截图）？
- [ ] Design Read 能在一句话里说清楚？
- [ ] 三个旋钮的值和 Design Read 一致？

---

**记住：这不是一份教条清单。Design Read 决定一切。如果规则和 Design Read 冲突，Design Read 赢。**
